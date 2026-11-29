from app.core.config import Settings


def _settings(**overrides: str) -> Settings:
    values = {
        "database_url": "postgresql://user:pw@db.example.supabase.co:5432/postgres",
        "direct_url": "postgres://user:pw@db.example.supabase.co:5432/postgres",
        "supabase_url": "https://example.supabase.co/",
        "frontend_origin": "http://localhost:5173, https://bondwise.app",
    }
    values.update(overrides)
    return Settings(_env_file=None, **values)


def test_database_urls_use_the_psycopg_driver() -> None:
    settings = _settings()

    assert settings.database_url.startswith("postgresql+psycopg://")
    assert settings.direct_url.startswith("postgresql+psycopg://")


def test_supabase_urls_are_derived_from_the_project_url() -> None:
    settings = _settings()

    assert settings.jwt_issuer == "https://example.supabase.co/auth/v1"
    assert settings.jwks_url == "https://example.supabase.co/auth/v1/.well-known/jwks.json"


def test_jwks_url_can_be_overridden() -> None:
    settings = _settings(supabase_jwks_url="https://keys.example.com/jwks.json")

    assert settings.jwks_url == "https://keys.example.com/jwks.json"


def test_cors_origins_are_split_on_commas() -> None:
    assert _settings().cors_origins == ["http://localhost:5173", "https://bondwise.app"]


def test_later_phase_keys_are_optional() -> None:
    settings = _settings()

    assert settings.anthropic_api_key is None
    assert settings.elevenlabs_api_key is None
    assert settings.qdrant_url is None
