from typing import Optional, Tuple
from ..extensions import db
from ..accounts.models import User
from ..inventory.models import Car, CarImage

DEFAULT_SEED_CARS = [
    {
        "make": "Toyota",
        "model": "Land Cruiser Prado TX-L",
        "year": 2020,
        "price": 6500000,
        "mileage": 48500,
        "engine_cc": 2755,
        "condition": "Foreign Used",
        "fuel_type": "Diesel",
        "transmission": "Automatic",
        "color": "Pearl White",
        "location": "Nairobi",
        "contact_phone": "+254740892332",
        "is_negotiable": True,
        "views": 184,
        "description": (
            "Immaculate 2020 Toyota Land Cruiser Prado TX-L 2.8L Turbo Diesel. "
            "7-seater beige leather interior, sunroof, 360-degree camera, adaptive cruise control, "
            "original auction sheet and clean NTSA logbook ready for transfer."
        ),
        "images": [
            "https://images.pexels.com/photos/34166839/pexels-photo-34166839.jpeg?auto=compress&cs=tinysrgb&w=1200",
            "https://images.pexels.com/photos/26442876/pexels-photo-26442876.jpeg?auto=compress&cs=tinysrgb&w=1200",
        ],
    },
    {
        "make": "Toyota",
        "model": "Harrier Hybrid",
        "year": 2019,
        "price": 3450000,
        "mileage": 54200,
        "engine_cc": 2500,
        "condition": "Foreign Used",
        "fuel_type": "Hybrid",
        "transmission": "CVT",
        "color": "Metallic Black",
        "location": "Nairobi",
        "contact_phone": "+254740892332",
        "is_negotiable": True,
        "views": 162,
        "description": (
            "Ex-Japan 2019 Toyota Harrier Hybrid E-Four AWD with panoramic glass roof, "
            "powered tailgate, half-leather seats, JBL audio, and Toyota Safety Sense. "
            "Fuel-efficient and freshly inspected at our Nairobi showroom."
        ),
        "images": [
            "https://images.pexels.com/photos/116675/pexels-photo-116675.jpeg?auto=compress&cs=tinysrgb&w=1200",
            "https://images.pexels.com/photos/170811/pexels-photo-170811.jpeg?auto=compress&cs=tinysrgb&w=1200",
        ],
    },
    {
        "make": "Subaru",
        "model": "Forester XT",
        "year": 2018,
        "price": 2850000,
        "mileage": 67800,
        "engine_cc": 2000,
        "condition": "Foreign Used",
        "fuel_type": "Petrol",
        "transmission": "Automatic",
        "color": "Dark Blue",
        "location": "Eldoret",
        "contact_phone": "+254740892332",
        "is_negotiable": True,
        "views": 139,
        "description": (
            "Turbocharged 2018 Subaru Forester XT with Symmetrical AWD, EyeSight driver assist, "
            "X-Mode terrain control, heated seats, and paddle shifters. Ideal for Kenyan highways and upcountry roads."
        ),
        "images": [
            "https://images.pexels.com/photos/100656/pexels-photo-100656.jpeg?auto=compress&cs=tinysrgb&w=1200",
            "https://images.pexels.com/photos/244206/pexels-photo-244206.jpeg?auto=compress&cs=tinysrgb&w=1200",
        ],
    },
    {
        "make": "Mazda",
        "model": "CX-5 XD L-Package",
        "year": 2021,
        "price": 3650000,
        "mileage": 41300,
        "engine_cc": 2200,
        "condition": "Foreign Used",
        "fuel_type": "Diesel",
        "transmission": "Automatic",
        "color": "Soul Red",
        "location": "Mombasa",
        "contact_phone": "+254740892332",
        "is_negotiable": False,
        "views": 127,
        "description": (
            "Low-mileage 2021 Mazda CX-5 2.2L SkyActiv-D L-Package. Bose surround sound, "
            "head-up display, full leather interior, lane-keep assist, and radar cruise control. Duty fully paid."
        ),
        "images": [
            "https://images.pexels.com/photos/210019/pexels-photo-210019.jpeg?auto=compress&cs=tinysrgb&w=1200",
            "https://images.pexels.com/photos/112460/pexels-photo-112460.jpeg?auto=compress&cs=tinysrgb&w=1200",
        ],
    },
    {
        "make": "Mercedes-Benz",
        "model": "C200 AMG Line",
        "year": 2019,
        "price": 4350000,
        "mileage": 52000,
        "engine_cc": 1500,
        "condition": "Kenyan Used",
        "fuel_type": "Petrol",
        "transmission": "Automatic",
        "color": "Selenite Grey",
        "location": "Nairobi",
        "contact_phone": "+254740892332",
        "is_negotiable": True,
        "views": 115,
        "description": (
            "Locally owned executive 2019 Mercedes-Benz C200 AMG Line with full DT Dobie service history. "
            "Burmester audio, ambient lighting, AMG styling pack, and clean NTSA transfer ready."
        ),
        "images": [
            "https://images.pexels.com/photos/120049/pexels-photo-120049.jpeg?auto=compress&cs=tinysrgb&w=1200",
            "https://images.pexels.com/photos/2365572/pexels-photo-2365572.jpeg?auto=compress&cs=tinysrgb&w=1200",
        ],
    },
    {
        "make": "Toyota",
        "model": "Hilux Double Cab 4x4",
        "year": 2022,
        "price": 5950000,
        "mileage": 18500,
        "engine_cc": 2800,
        "condition": "Brand New",
        "fuel_type": "Diesel",
        "transmission": "Manual",
        "color": "Silver Metallic",
        "location": "Nakuru",
        "contact_phone": "+254740892332",
        "is_negotiable": True,
        "views": 108,
        "description": (
            "Showroom-condition Toyota Hilux 2.8 GD-6 4x4 Double Cab. Heavy-duty suspension, "
            "rear diff-lock, factory roll bar, touchscreen infotainment with Apple CarPlay/Android Auto."
        ),
        "images": [
            "https://images.pexels.com/photos/1592384/pexels-photo-1592384.jpeg?auto=compress&cs=tinysrgb&w=1200",
            "https://images.pexels.com/photos/1335077/pexels-photo-1335077.jpeg?auto=compress&cs=tinysrgb&w=1200",
        ],
    },
]


def ensure_default_users() -> Tuple[User, User]:
    admin = User.query.filter_by(email="admin@simat.com").first()
    if not admin:
        admin = User(
            name="Simatei Admin",
            email="admin@simat.com",
            role="admin",
            phone="+254740892332",
        )
        admin.set_password("Admin123!")
        db.session.add(admin)

    seller = User.query.filter_by(email="seller@simat.com").first()
    if not seller:
        seller = User(
            name="Simatei Showroom",
            email="seller@simat.com",
            role="user",
            phone="+254740892332",
        )
        seller.set_password("Seller123!")
        db.session.add(seller)

    db.session.flush()
    return admin, seller


def ensure_seed_catalog(min_vehicles: int = 6) -> int:
    """Idempotently ensure default Kenyan showroom vehicles exist when catalog is sparse."""
    _, seller = ensure_default_users()

    # Backfill missing engine_cc / mileage on any legacy seeded Prado
    legacy_prado: Optional[Car] = Car.query.filter_by(
        make="Toyota", model="Land Cruiser Prado", year=2020
    ).first()
    if legacy_prado:
        if legacy_prado.mileage is None:
            legacy_prado.mileage = 48500
        if legacy_prado.engine_cc is None:
            legacy_prado.engine_cc = 2755
        if not legacy_prado.contact_phone:
            legacy_prado.contact_phone = "+254740892332"
        if legacy_prado.condition == "Used":
            legacy_prado.condition = "Foreign Used"

    existing_count = Car.query.count()
    created = 0
    if existing_count < min_vehicles:
        for item in DEFAULT_SEED_CARS:
            # Skip if a matching make+model+year (or legacy Prado) already exists
            exists = Car.query.filter(
                Car.make == item["make"],
                Car.year == item["year"],
                Car.model.ilike(f"%{item['model'].split()[0]}%"),
            ).first()
            if exists:
                continue

            car = Car(
                make=item["make"],
                model=item["model"],
                year=item["year"],
                price=item["price"],
                currency="KES",
                mileage=item["mileage"],
                engine_cc=item["engine_cc"],
                condition=item["condition"],
                fuel_type=item["fuel_type"],
                transmission=item["transmission"],
                color=item["color"],
                location=item["location"],
                contact_phone=item["contact_phone"],
                is_negotiable=item["is_negotiable"],
                is_available=True,
                is_sold=False,
                views=item["views"],
                description=item["description"],
                seller_id=seller.id,
            )
            db.session.add(car)
            db.session.flush()
            for idx, img_url in enumerate(item["images"]):
                db.session.add(
                    CarImage(url=img_url, is_primary=(idx == 0), car_id=car.id)
                )
            created += 1

    db.session.commit()
    return created
