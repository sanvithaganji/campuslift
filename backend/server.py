from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional, Literal
import uuid
from datetime import datetime, timezone, timedelta
import random

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

app = FastAPI()
api_router = APIRouter(prefix="/api")

# ==================== MODELS ====================

class User(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    email: EmailStr
    name: str
    college_id: str
    gender: Literal["Male", "Female", "Other"]
    branch: str
    year: str
    phone: str
    is_driver: bool = False
    rating: float = 5.0
    total_rides: int = 0
    eco_points: int = 0
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

class UserCreate(BaseModel):
    email: EmailStr
    password: str
    name: str
    college_id: str
    gender: Literal["Male", "Female", "Other"]
    branch: str
    year: str
    phone: str

class LoginRequest(BaseModel):
    email: EmailStr
    password: str

class Vehicle(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    driver_id: str
    vehicle_type: Literal["Car", "Bike", "Auto"]
    vehicle_number: str
    model: str
    color: str
    seats_available: int
    verified: bool = False
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

class VehicleCreate(BaseModel):
    vehicle_type: Literal["Car", "Bike", "Auto"]
    vehicle_number: str
    model: str
    color: str
    seats_available: int

class RideRequest(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    pickup_location: str
    drop_location: str
    departure_time: str
    ride_type: Literal["Ride Sharing", "Vehicle Pooling"]
    timing_type: Literal["Now", "Scheduled"] = "Now"
    wait_time_minutes: int = 5
    vehicle_preference: Literal["Car", "Bike", "Auto", "Any"] = "Any"
    gender_preference: Literal["Any", "Same Gender Only"]
    seats_needed: int = 1
    estimated_fare: Optional[float] = None
    status: Literal["pending", "matched", "active", "completed", "cancelled"] = "pending"
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

class RideRequestCreate(BaseModel):
    pickup_location: str
    drop_location: str
    departure_time: str
    ride_type: Literal["Ride Sharing", "Vehicle Pooling"]
    timing_type: Literal["Now", "Scheduled"] = "Now"
    wait_time_minutes: int = 5
    vehicle_preference: Literal["Car", "Bike", "Auto", "Any"] = "Any"
    gender_preference: Literal["Any", "Same Gender Only"]
    seats_needed: int = 1

class DriverRide(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    driver_id: str
    vehicle_id: str
    pickup_location: str
    destination: str
    departure_time: str
    seats_available: int
    base_price: float
    discounted_price: float
    status: Literal["active", "full", "completed", "cancelled"] = "active"
    passengers: List[str] = []
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

class DriverRideCreate(BaseModel):
    vehicle_id: str
    pickup_location: str
    destination: str
    departure_time: str
    seats_available: int
    base_price: float
    discounted_price: float

class RideMatch(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    ride_request_id: str
    matched_with: str  # user_id or driver_ride_id
    match_type: Literal["user", "driver"]
    meeting_point: str
    status: Literal["pending", "accepted", "rejected"] = "pending"
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

class ChatMessage(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    ride_id: str
    sender_id: str
    message: str
    timestamp: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

class RideRating(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    ride_id: str
    rated_by: str
    rated_user: str
    rating: float
    feedback: Optional[str] = None
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

class RideRatingCreate(BaseModel):
    ride_id: str
    rated_user: str
    rating: float
    feedback: Optional[str] = None

class EmergencyAlert(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    ride_id: str
    location: str
    alert_type: str
    timestamp: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

class PaymentSplit(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    ride_id: str
    total_fare: float
    passengers: List[dict]  # [{user_id, amount, distance_traveled, paid}]
    split_type: Literal["equal", "distance_based"] = "equal"
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

# ==================== AUTH ROUTES ====================

@api_router.post("/auth/register", response_model=User)
async def register(user_data: UserCreate):
    # Check if user exists
    existing = await db.users.find_one({"email": user_data.email}, {"_id": 0})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    user_dict = user_data.model_dump()
    password = user_dict.pop("password")
    user_obj = User(**user_dict)
    
    doc = user_obj.model_dump()
    await db.users.insert_one(doc)
    await db.passwords.insert_one({"email": user_data.email, "password": password})
    
    return user_obj

@api_router.post("/auth/login")
async def login(login_data: LoginRequest):
    user = await db.users.find_one({"email": login_data.email}, {"_id": 0})
    if not user:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    pwd_doc = await db.passwords.find_one({"email": login_data.email})
    if not pwd_doc or pwd_doc["password"] != login_data.password:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    return {"user": user, "token": f"mock_token_{user['id']}"}

@api_router.get("/users/{user_id}", response_model=User)
async def get_user(user_id: str):
    user = await db.users.find_one({"id": user_id}, {"_id": 0})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user

@api_router.put("/users/{user_id}/driver-status")
async def update_driver_status(user_id: str, is_driver: bool):
    result = await db.users.update_one(
        {"id": user_id},
        {"$set": {"is_driver": is_driver}}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="User not found")
    return {"success": True}

# ==================== VEHICLE ROUTES ====================

@api_router.post("/vehicles", response_model=Vehicle)
async def create_vehicle(vehicle_data: VehicleCreate, driver_id: str):
    vehicle_obj = Vehicle(driver_id=driver_id, **vehicle_data.model_dump())
    doc = vehicle_obj.model_dump()
    await db.vehicles.insert_one(doc)
    
    # Update user to be a driver
    await db.users.update_one({"id": driver_id}, {"$set": {"is_driver": True}})
    
    return vehicle_obj

@api_router.get("/vehicles/user/{user_id}", response_model=List[Vehicle])
async def get_user_vehicles(user_id: str):
    vehicles = await db.vehicles.find({"driver_id": user_id}, {"_id": 0}).to_list(100)
    return vehicles

# ==================== RIDE REQUEST ROUTES ====================

@api_router.post("/ride-requests", response_model=RideRequest)
async def create_ride_request(ride_data: RideRequestCreate, user_id: str):
    ride_obj = RideRequest(user_id=user_id, **ride_data.model_dump())
    doc = ride_obj.model_dump()
    await db.ride_requests.insert_one(doc)
    return ride_obj

@api_router.get("/ride-requests/{request_id}", response_model=RideRequest)
async def get_ride_request(request_id: str):
    ride = await db.ride_requests.find_one({"id": request_id}, {"_id": 0})
    if not ride:
        raise HTTPException(status_code=404, detail="Ride request not found")
    return ride

@api_router.get("/ride-requests/user/{user_id}", response_model=List[RideRequest])
async def get_user_ride_requests(user_id: str):
    rides = await db.ride_requests.find({"user_id": user_id}, {"_id": 0}).to_list(100)
    return rides

# ==================== DRIVER RIDE ROUTES ====================

@api_router.post("/driver-rides", response_model=DriverRide)
async def create_driver_ride(ride_data: DriverRideCreate, driver_id: str):
    ride_obj = DriverRide(driver_id=driver_id, **ride_data.model_dump())
    doc = ride_obj.model_dump()
    await db.driver_rides.insert_one(doc)
    return ride_obj

@api_router.get("/driver-rides/driver/{driver_id}", response_model=List[DriverRide])
async def get_driver_rides(driver_id: str):
    rides = await db.driver_rides.find({"driver_id": driver_id}, {"_id": 0}).to_list(100)
    return rides

@api_router.get("/driver-rides/available")
async def get_available_driver_rides(pickup: str, destination: str):
    # Mock matching logic - find rides with similar routes
    rides = await db.driver_rides.find({"status": "active"}, {"_id": 0}).to_list(100)
    
    # Simulate matching
    matched_rides = []
    for ride in rides:
        if ride["seats_available"] > 0:
            driver = await db.users.find_one({"id": ride["driver_id"]}, {"_id": 0})
            vehicle = await db.vehicles.find_one({"id": ride["vehicle_id"]}, {"_id": 0})
            matched_rides.append({
                **ride,
                "driver": driver,
                "vehicle": vehicle
            })
    
    return matched_rides[:5]  # Return top 5 matches

# ==================== MATCHING ROUTES ====================

@api_router.get("/matches/{request_id}")
async def find_matches(request_id: str):
    ride_request = await db.ride_requests.find_one({"id": request_id}, {"_id": 0})
    if not ride_request:
        raise HTTPException(status_code=404, detail="Ride request not found")
    
    matches = []
    
    if ride_request["ride_type"] == "Ride Sharing":
        # Find other users with similar routes
        other_requests = await db.ride_requests.find({
            "id": {"$ne": request_id},
            "status": "pending",
            "ride_type": "Ride Sharing"
        }, {"_id": 0}).to_list(10)
        
        for req in other_requests:
            user = await db.users.find_one({"id": req["user_id"]}, {"_id": 0})
            # Apply gender preference filter
            requester = await db.users.find_one({"id": ride_request["user_id"]}, {"_id": 0})
            if ride_request["gender_preference"] == "Same Gender Only":
                if user["gender"] != requester["gender"]:
                    continue
            
            matches.append({
                "match_id": str(uuid.uuid4()),
                "type": "user",
                "ride_request": req,
                "user": user,
                "meeting_point": "Main Gate",
                "distance": f"{random.randint(1, 5)} km",
                "estimated_time": f"{random.randint(5, 15)} mins"
            })
    
    else:  # Vehicle Pooling
        driver_rides = await db.driver_rides.find({
            "status": "active",
            "seats_available": {"$gte": ride_request["seats_needed"]}
        }, {"_id": 0}).to_list(10)
        
        for ride in driver_rides:
            driver = await db.users.find_one({"id": ride["driver_id"]}, {"_id": 0})
            vehicle = await db.vehicles.find_one({"id": ride["vehicle_id"]}, {"_id": 0})
            
            matches.append({
                "match_id": str(uuid.uuid4()),
                "type": "driver",
                "driver_ride": ride,
                "driver": driver,
                "vehicle": vehicle,
                "meeting_point": "College Parking",
                "distance": f"{random.randint(1, 3)} km",
                "estimated_time": f"{random.randint(3, 10)} mins"
            })
    
    return matches[:5]

@api_router.post("/matches/{match_id}/accept")
async def accept_match(match_id: str, ride_request_id: str, matched_with: str, match_type: str):
    # Update ride request status
    await db.ride_requests.update_one(
        {"id": ride_request_id},
        {"$set": {"status": "matched"}}
    )
    
    # Create match record
    match_obj = RideMatch(
        ride_request_id=ride_request_id,
        matched_with=matched_with,
        match_type=match_type,
        meeting_point="Main Gate" if match_type == "user" else "College Parking",
        status="accepted"
    )
    await db.matches.insert_one(match_obj.model_dump())
    
    if match_type == "driver":
        # Update driver ride seats
        await db.driver_rides.update_one(
            {"id": matched_with},
            {"$inc": {"seats_available": -1}, "$push": {"passengers": ride_request_id}}
        )
    
    return {"success": True, "message": "Match accepted"}

@api_router.post("/matches/{match_id}/reject")
async def reject_match(match_id: str):
    return {"success": True, "message": "Match rejected"}

# ==================== CHAT ROUTES ====================

@api_router.get("/chat/{ride_id}")
async def get_chat_messages(ride_id: str):
    messages = await db.chat_messages.find({"ride_id": ride_id}, {"_id": 0}).to_list(100)
    return messages

@api_router.post("/chat")
async def send_message(message: ChatMessage):
    doc = message.model_dump()
    await db.chat_messages.insert_one(doc)
    return message

# ==================== RATING ROUTES ====================

@api_router.post("/ratings", response_model=RideRating)
async def create_rating(rating_data: RideRatingCreate, rated_by: str):
    rating_obj = RideRating(rated_by=rated_by, **rating_data.model_dump())
    doc = rating_obj.model_dump()
    await db.ratings.insert_one(doc)
    
    # Update user rating
    user_ratings = await db.ratings.find({"rated_user": rating_data.rated_user}, {"_id": 0}).to_list(1000)
    if user_ratings:
        avg_rating = sum(r["rating"] for r in user_ratings) / len(user_ratings)
        await db.users.update_one(
            {"id": rating_data.rated_user},
            {"$set": {"rating": round(avg_rating, 2)}, "$inc": {"total_rides": 1}}
        )
    
    return rating_obj

# ==================== ECO STATS ROUTES ====================

@api_router.get("/eco-stats/{user_id}")
async def get_eco_stats(user_id: str):
    user = await db.users.find_one({"id": user_id}, {"_id": 0})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    # Calculate mock eco stats
    total_rides = user.get("total_rides", 0)
    fuel_saved = total_rides * 2.5  # Mock: 2.5L per ride
    co2_reduced = fuel_saved * 2.3  # Mock: 2.3kg CO2 per liter
    trees_equivalent = co2_reduced / 21.77  # Mock: 1 tree absorbs 21.77kg CO2/year
    
    return {
        "eco_points": user.get("eco_points", 0),
        "total_rides": total_rides,
        "fuel_saved_liters": round(fuel_saved, 2),
        "co2_reduced_kg": round(co2_reduced, 2),
        "trees_equivalent": round(trees_equivalent, 2),
        "rank": "Eco Warrior" if total_rides > 20 else "Green Commuter" if total_rides > 10 else "Eco Beginner"
    }

# ==================== EMERGENCY ROUTES ====================

@api_router.post("/emergency")
async def send_emergency_alert(alert: EmergencyAlert):
    doc = alert.model_dump()
    await db.emergency_alerts.insert_one(doc)
    return {"success": True, "message": "Emergency alert sent"}

# ==================== LIVE TRACKING ROUTES ====================

@api_router.get("/tracking/{ride_id}")
async def get_ride_tracking(ride_id: str):
    # Mock GPS tracking data
    return {
        "ride_id": ride_id,
        "current_location": {"lat": 28.6139 + random.uniform(-0.01, 0.01), "lng": 77.2090 + random.uniform(-0.01, 0.01)},
        "eta_minutes": random.randint(5, 20),
        "distance_remaining_km": round(random.uniform(1, 10), 2),
        "speed_kmph": random.randint(20, 60),
        "route_path": [
            {"lat": 28.6139, "lng": 77.2090},
            {"lat": 28.6149, "lng": 77.2100},
            {"lat": 28.6159, "lng": 77.2110}
        ]
    }

# ==================== PAYMENT ROUTES ====================

@api_router.post("/payment/split")
async def calculate_payment_split(ride_id: str, total_fare: float, passengers: List[dict]):
    # passengers = [{user_id, distance_traveled (optional)}]
    
    # Check if distance-based split is needed
    has_distance = any(p.get("distance_traveled") for p in passengers)
    
    if has_distance:
        # Distance-based split
        total_distance = sum(p.get("distance_traveled", 0) for p in passengers)
        for p in passengers:
            p["amount"] = round((p.get("distance_traveled", 0) / total_distance) * total_fare, 2)
            p["paid"] = False
        split_type = "distance_based"
    else:
        # Equal split
        amount_per_person = round(total_fare / len(passengers), 2)
        for p in passengers:
            p["amount"] = amount_per_person
            p["paid"] = False
        split_type = "equal"
    
    payment_split = PaymentSplit(
        ride_id=ride_id,
        total_fare=total_fare,
        passengers=passengers,
        split_type=split_type
    )
    
    await db.payment_splits.insert_one(payment_split.model_dump())
    return payment_split

@api_router.get("/payment/{ride_id}")
async def get_payment_split(ride_id: str):
    payment = await db.payment_splits.find_one({"ride_id": ride_id}, {"_id": 0})
    if not payment:
        raise HTTPException(status_code=404, detail="Payment not found")
    return payment

app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()