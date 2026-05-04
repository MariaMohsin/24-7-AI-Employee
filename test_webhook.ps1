$b = "From=whatsapp%3A%2B923333141777&To=whatsapp%3A%2B14155238886&Body=hi&NumMedia=0&MessageSid=test123&ProfileName=Maria"
Invoke-RestMethod -Uri "http://localhost:8001/webhooks/whatsapp" -Method POST -ContentType "application/x-www-form-urlencoded" -Body $b
