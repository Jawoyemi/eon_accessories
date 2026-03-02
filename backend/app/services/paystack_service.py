import httpx
from fastapi import HTTPException
from app.core.config import settings

class PaystackService:
    def __init__(self):
        self.secret_key = settings.PAYSTACK_SECRET_KEY
        self.base_url = "https://api.paystack.co"
        self.headers = {
            "Authorization": f"Bearer {self.secret_key}",
            "Content-Type": "application/json",
        }

    async def verify_transaction(self, reference: str):
        """
        Verify a transaction balance and status from Paystack.
        Returns amount in Naira (float).
        """
        try:
            async with httpx.AsyncClient(timeout=30.0) as client:
                response = await client.get(
                    f"{self.base_url}/transaction/verify/{reference}",
                    headers=self.headers
                )
                
                if response.status_code == 200:
                    data = response.json()
                    if data["status"] and data["data"]["status"] == "success":
                        # Paystack amount is in kobo, convert to Naira
                        amount_paid = data["data"]["amount"] / 100
                        return {
                            "success": True,
                            "amount": amount_paid,
                            "data": data["data"]
                        }
                return {"success": False, "message": "Verification failed at Paystack"}
        except httpx.RequestError as exc:
            # Could log error here
            raise HTTPException(status_code=503, detail=f"Payment service unavailable: {str(exc)}")
        except Exception as exc:
            raise HTTPException(status_code=500, detail=f"Payment verification error: {str(exc)}")

paystack_service = PaystackService()
