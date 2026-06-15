import os
from sqlalchemy import create_engine, event
from sqlalchemy.orm import sessionmaker

DATABASE_URL = os.getenv("DATABASE_URL", "")

# If no DATABASE_URL or it points to unavailable PostgreSQL, use SQLite
if not DATABASE_URL or DATABASE_URL.startswith("postgresql"):
    # Try PostgreSQL first, fall back to SQLite
    try:
        if DATABASE_URL:
            _test_engine = create_engine(DATABASE_URL)
            with _test_engine.connect() as _conn:
                pass
            _test_engine.dispose()
            # PostgreSQL works
        else:
            raise Exception("No DATABASE_URL")
    except Exception:
        # Fall back to SQLite
        db_path = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), "athletica.db")
        DATABASE_URL = f"sqlite:///{db_path}"
        print(f"[DB] PostgreSQL unavailable, using SQLite: {DATABASE_URL}")

if DATABASE_URL.startswith("sqlite"):
    engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})

    # Enable WAL mode and foreign keys for SQLite
    @event.listens_for(engine, "connect")
    def _set_sqlite_pragma(dbapi_connection, connection_record):
        cursor = dbapi_connection.cursor()
        cursor.execute("PRAGMA journal_mode=WAL;")
        cursor.execute("PRAGMA foreign_keys=ON;")
        cursor.close()
else:
    # Docker uses hostname "postgres"; when running locally, swap to localhost
    if "postgres:" in DATABASE_URL and "localhost" not in DATABASE_URL:
        DATABASE_URL = DATABASE_URL.replace("@postgres:", "@localhost:")
    engine = create_engine(DATABASE_URL)

SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine,
)
