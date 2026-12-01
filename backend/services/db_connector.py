import json
from sqlalchemy import create_engine, text, inspect
from sqlalchemy.engine import URL


class DBConnector:
    DRIVERS = {
        "mysql": "mysql+pymysql",
        "postgresql": "postgresql+psycopg2",
        "sqlite": "sqlite",
    }

    def __init__(self, db_type: str, host: str = "", port: int = 0,
                 database: str = "", username: str = "", password: str = ""):
        self.db_type = db_type
        if db_type not in self.DRIVERS:
            raise ValueError(f"Desteklenmeyen veritabanı: {db_type}")

        if db_type == "sqlite":
            url = URL.create("sqlite", database=database)
        else:
            url = URL.create(
                self.DRIVERS[db_type], username=username, password=password,
                host=host, port=port or None, database=database,
            )
        self.engine = create_engine(url)

    def test_connection(self) -> bool:
        try:
            with self.engine.connect() as conn:
                conn.execute(text("SELECT 1"))
            return True
        except Exception:
            return False

    def get_tables(self) -> list[str]:
        inspector = inspect(self.engine)
        return inspector.get_table_names()

    def get_table_schema(self, table_name: str) -> list[dict]:
        inspector = inspect(self.engine)
        columns = inspector.get_columns(table_name)
        return [{"name": c["name"], "type": str(c["type"])} for c in columns]

    def extract_table_data(self, table_name: str, limit: int = 1000) -> list[str]:
        quoted = self.engine.dialect.identifier_preparer.quote(table_name)
        with self.engine.connect() as conn:
            result = conn.execute(
                text(f"SELECT * FROM {quoted} LIMIT :limit"),
                {"limit": limit},
            )
            columns = list(result.keys())
            chunks = []
            for row in result:
                row_text = " | ".join(
                    f"{col}: {val}" for col, val in zip(columns, row) if val is not None
                )
                chunks.append(row_text)
        return chunks

    def extract_all_tables(self, tables: list[str] | None = None, limit: int = 1000) -> list[str]:
        existing = set(self.get_tables())
        if tables is None:
            tables = list(existing)
        unknown = [t for t in tables if t not in existing]
        if unknown:
            raise ValueError(f"Tablo bulunamadı: {', '.join(unknown)}")
        all_chunks = []
        for table in tables:
            schema = self.get_table_schema(table)
            schema_text = f"Tablo: {table} | Kolonlar: {json.dumps(schema, ensure_ascii=False)}"
            all_chunks.append(schema_text)
            all_chunks.extend(self.extract_table_data(table, limit))
        return all_chunks
