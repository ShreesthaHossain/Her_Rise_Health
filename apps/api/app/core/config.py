from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    database_url: str = "sqlite:///./herrise.db"
    secret_key: str = "dev-only-change-me"
    cors_origins: str = (
        "http://localhost:5173,http://127.0.0.1:5173,"
        "http://localhost:3000,http://127.0.0.1:3000"
    )
    access_token_minutes: int = 60 * 24 * 7
    app_env: str = "local"
    frontend_url: str = "http://localhost:3000"
    backend_url: str = "http://localhost:8000"
    supabase_url: str = ""
    supabase_jwks_url: str = ""
    supabase_jwt_secret: str = ""
    supabase_jwt_issuer: str = ""
    supabase_jwt_audience: str = "authenticated"
    supabase_service_role_key: str = ""
    account_database_url: str = ""
    chat_encryption_key: str = ""
    llm_api_base: str = ""
    llm_api_key: str = ""
    llm_model: str = ""
    embedding_api_base: str = ""
    embedding_api_key: str = ""
    embedding_model: str = ""
    embedding_dimensions: int = 0
    embedding_min_cosine: float | None = None
    retrieval_count: int = 4
    ai_rate_limit: int = 20
    ai_rate_window_seconds: int = 600

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    @property
    def is_local(self) -> bool:
        return self.app_env.strip().lower() in {"local", "test", "development", "dev"}

    def check_secrets(self) -> None:
        """Refuse to start outside local development with a well-known secret."""
        if not self.is_local and self.secret_key in {"", "dev-only-change-me", "change-me"}:
            raise RuntimeError("SECRET_KEY must be set to a private value when APP_ENV is not local.")

    @property
    def cors_origin_list(self) -> list[str]:
        return [origin.strip() for origin in self.cors_origins.split(",") if origin.strip()]


settings = Settings()
