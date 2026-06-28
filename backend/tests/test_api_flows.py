def auth_headers(token):
    return {"Authorization": f"Bearer {token}"}


def register_user(client, nombre, email, password="secreto123"):
    response = client.post(
        "/auth/register",
        json={
            "nombre": nombre,
            "email": email,
            "password": password,
        },
    )
    assert response.status_code == 201
    return response.json()


def create_prenda(client, token, titulo="Camisa blanca"):
    response = client.post(
        "/prendas",
        headers=auth_headers(token),
        json={
            "titulo": titulo,
            "descripcion": "Camisa en buen estado para uso casual.",
            "precio": 18.5,
            "talla": "M",
            "categoria": "Camisetas",
            "ubicacion": "Guayaquil",
            "acepta_intercambio": True,
            "estado": "Disponible",
            "imagen_url": None,
        },
    )
    assert response.status_code == 201
    return response.json()


def test_health_endpoint(client):
    response = client.get("/test")

    assert response.status_code == 200
    assert response.json() == {"message": "API funcionando correctamente"}


def test_register_login_and_create_prenda(client):
    session = register_user(client, "Ana", "ana@example.com")

    login_response = client.post(
        "/auth/login",
        json={"email": "ana@example.com", "password": "secreto123"},
    )

    assert login_response.status_code == 200
    assert login_response.json()["user"]["email"] == "ana@example.com"

    prenda = create_prenda(client, session["token"])

    assert prenda["titulo"] == "Camisa blanca"
    assert prenda["usuario_id"] == session["user"]["id"]


def test_favorites_flow(client):
    seller = register_user(client, "Bruno", "bruno@example.com")
    buyer = register_user(client, "Carla", "carla@example.com")
    prenda = create_prenda(client, seller["token"], "Chaqueta azul")

    favorite_response = client.post(
        f"/favoritos/{prenda['id']}",
        headers=auth_headers(buyer["token"]),
    )
    favorites_response = client.get(
        "/favoritos",
        headers=auth_headers(buyer["token"]),
    )

    assert favorite_response.status_code == 201
    assert favorite_response.json()["prenda"]["id"] == prenda["id"]
    assert favorites_response.status_code == 200
    assert favorites_response.json()[0]["prenda"]["titulo"] == "Chaqueta azul"


def test_interest_request_flow(client):
    seller = register_user(client, "Daniel", "daniel@example.com")
    buyer = register_user(client, "Elena", "elena@example.com")
    prenda = create_prenda(client, seller["token"], "Vestido verde")

    request_response = client.post(
        "/solicitudes",
        headers=auth_headers(buyer["token"]),
        json={
            "prenda_id": prenda["id"],
            "tipo": "compra",
            "mensaje": "Hola, me interesa.",
        },
    )
    received_response = client.get(
        "/solicitudes/recibidas",
        headers=auth_headers(seller["token"]),
    )

    assert request_response.status_code == 201
    assert request_response.json()["estado"] == "Pendiente"
    assert received_response.status_code == 200
    assert received_response.json()[0]["interesado_nombre"] == "Elena"

    update_response = client.patch(
        f"/solicitudes/{request_response.json()['id']}",
        headers=auth_headers(seller["token"]),
        json={"estado": "Aceptada"},
    )

    assert update_response.status_code == 200
    assert update_response.json()["estado"] == "Aceptada"


def test_create_prenda_requires_token(client):
    response = client.post(
        "/prendas",
        json={
            "titulo": "Prenda sin token",
            "descripcion": "Esta publicacion no deberia ser aceptada.",
            "precio": 10,
            "talla": "S",
            "categoria": "Camisetas",
            "ubicacion": "Guayaquil",
        },
    )

    assert response.status_code == 401
    assert response.json()["detail"] == "Debes iniciar sesion"


def test_cannot_update_or_delete_other_users_prenda(client):
    owner = register_user(client, "Fernanda", "fernanda@example.com")
    other_user = register_user(client, "Gabriel", "gabriel@example.com")
    prenda = create_prenda(client, owner["token"], "Pantalon negro")

    update_response = client.patch(
        f"/prendas/{prenda['id']}",
        headers=auth_headers(other_user["token"]),
        json={"precio": 30},
    )
    delete_response = client.delete(
        f"/prendas/{prenda['id']}",
        headers=auth_headers(other_user["token"]),
    )

    assert update_response.status_code == 403
    assert update_response.json()["detail"] == (
        "Solo el usuario que publico esta prenda puede editarla"
    )
    assert delete_response.status_code == 403
    assert delete_response.json()["detail"] == (
        "Solo el usuario que publico esta prenda puede retirarla"
    )


def test_get_missing_prenda_returns_404(client):
    response = client.get("/prendas/999999")

    assert response.status_code == 404
    assert response.json()["detail"] == "Prenda no encontrada"


def test_cannot_request_own_prenda(client):
    owner = register_user(client, "Helena", "helena@example.com")
    prenda = create_prenda(client, owner["token"], "Blusa propia")

    response = client.post(
        "/solicitudes",
        headers=auth_headers(owner["token"]),
        json={
            "prenda_id": prenda["id"],
            "tipo": "compra",
            "mensaje": "No deberia poder enviarme esto.",
        },
    )

    assert response.status_code == 400
    assert response.json()["detail"] == "No puedes enviar esta solicitud"


def test_cannot_favorite_own_prenda(client):
    owner = register_user(client, "Isabel", "isabel@example.com")
    prenda = create_prenda(client, owner["token"], "Zapatos propios")

    response = client.post(
        f"/favoritos/{prenda['id']}",
        headers=auth_headers(owner["token"]),
    )

    assert response.status_code == 400
    assert response.json()["detail"] == "No puedes guardar esta prenda como favorita"


def test_upload_prenda_image(client):
    session = register_user(client, "Julia", "julia@example.com")

    response = client.post(
        "/prendas/imagenes",
        headers=auth_headers(session["token"]),
        files={"imagen": ("camisa.png", b"fake-image-content", "image/png")},
    )

    assert response.status_code == 201
    assert response.json()["imagen_url"].startswith("/uploads/")
    assert response.json()["imagen_url"].endswith(".png")


def test_upload_prenda_image_rejects_invalid_extension(client):
    session = register_user(client, "Kevin", "kevin@example.com")

    response = client.post(
        "/prendas/imagenes",
        headers=auth_headers(session["token"]),
        files={"imagen": ("archivo.txt", b"not-image", "image/png")},
    )

    assert response.status_code == 400
    assert response.json()["detail"] == "Formato de imagen no permitido"
