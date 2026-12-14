from app import create_app
from app.extensions import db
from app.seeds.catalog import ensure_seed_catalog

app = create_app("development")

with app.app_context():
    db.drop_all()
    db.create_all()
    count = ensure_seed_catalog(min_vehicles=6)
    print(f"Seeded default users and {count} Kenyan showroom vehicles.")
