import json
from sqlalchemy import create_engine, text, inspect


class DBConnector:
    SUPPORTED_TYPES = {
        "mysql": "mysql+pymysql://{user}:{password}@{host}:{port}/{database}",
        "postgresql": "postgresql+psycopg2://{user}:{password}@{host}:{port}/{database}",
        "sqlite": "sqlite:///{database}",
    }

    def __init__(self, db_type: str, host: str = "", port: int = 0,
                 database: str = "", username: str = "", password: str = ""):
        self.db_type = db_type
        if db_type not in self.SUPPORTED_TYPES:
            raise ValueError(f"Desteklenmeyen veritabanı: {db_type}")

        url_template = self.SUPPORTED_TYPES[db_type]
        self.url = url_template.format(
            user=username, password=password,
            host=host, port=port, database=database,
        )
        self.engine = create_engine(self.url)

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
        with self.engine.connect() as conn:
            result = conn.execute(
                text(f"SELECT * FROM {table_name} LIMIT :limit"),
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
        if tables is None:
            tables = self.get_tables()
        all_chunks = []
        for table in tables:
            schema = self.get_table_schema(table)
            schema_text = f"Tablo: {table} | Kolonlar: {json.dumps(schema, ensure_ascii=False)}"
            all_chunks.append(schema_text)
            all_chunks.extend(self.extract_table_data(table, limit))
        return all_chunks
