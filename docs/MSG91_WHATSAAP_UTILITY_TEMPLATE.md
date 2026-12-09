# ReviveReadings WhatsApp Utility Templates

## Standard MSG91 Settings

Use these settings for every template:

```text
Category: Utility
Type: Custom
Variable Type: Name
Language: English
Header: None
```

Use meaningful variable names in `snake_case`. Do not use positional variables such as `{{1}}` or `{{2}}` for these new templates.

TTL recommendations:

- Request missed, request cancelled, and recharge cancelled: `3600` seconds.
- Appointment payment cancelled and report payment cancelled: `3600` seconds.
- Appointment and report updates: `43200` seconds.

TTL means the time for which WhatsApp will try to deliver the message when the recipient is unavailable.

------------------------------------------------------------------------

## 1. Customer - Request Missed

**Template Name:** `customer_request_missed`
**Category:** Utility
**Type:** Custom
**Variable Type:** Name
**Header:** None
**TTL:** 3600 seconds
**Footer:** Team ReviveReadings
**Button:** None

### Body

Hi {{customer_name}},

We're sorry we couldn't connect you with an astrologer during your recent request.

Your request has now been closed. You may submit a new consultation request whenever needed.

Thank you for choosing ReviveReadings.

### Variables

- `{{customer_name}}` = Customer name

------------------------------------------------------------------------

## 2. Customer - Request Cancelled

**Template Name:** `customer_request_cancelled`
**Category:** Utility
**Type:** Custom
**Variable Type:** Name
**Header:** None
**TTL:** 3600 seconds
**Footer:** Team ReviveReadings
**Button:** None

### Body

Hi {{customer_name}},

Your recent ReviveReadings consultation request has been cancelled as requested.

No further action is needed. You may submit a new consultation request whenever needed.

Thank you for choosing ReviveReadings.

### Variables

- `{{customer_name}}` = Customer name

------------------------------------------------------------------------

## 3. Customer - Recharge Cancelled

**Template Name:** `customer_recharge_cancelled`
**Category:** Utility
**Type:** Custom
**Variable Type:** Name
**Header:** None
**TTL:** 3600 seconds
**Footer:** Team ReviveReadings
**Button:** None

### Body

Hi {{customer_name}},

Your recent ReviveReadings wallet recharge was not completed.

If you cancelled the recharge, no further action is needed. You may recharge your wallet again whenever needed.

Thank you for choosing ReviveReadings.

### Variables

- `{{customer_name}}` = Customer name

------------------------------------------------------------------------

## 4. Customer - Appointment Confirmed

**Template Name:** `customer_appointment_confirmed`
**Category:** Utility
**Type:** Custom
**Variable Type:** Name
**Header:** None
**TTL:** 43200 seconds
**Footer:** Team ReviveReadings
**Button:** None

### Body

Hi {{customer_name}},

Your ReviveReadings appointment is confirmed.

Expert: {{expert_name}}
Date & Time: {{appointment_datetime}}
Consultation Type: {{consultation_type}}
Reference No.: {{reference_number}}

Your session link: {{session_link}}

Please join a few minutes before the scheduled time.

Thank you for choosing ReviveReadings.

### Variables

- `{{customer_name}}` = Customer name
- `{{expert_name}}` = Expert name
- `{{appointment_datetime}}` = Confirmed date and time
- `{{consultation_type}}` = Consultation type
- `{{reference_number}}` = Appointment reference number, for example `RR-APT-7K4M2Q9X`
- `{{session_link}}` = Session or meeting link

------------------------------------------------------------------------

## 5. Customer - Appointment Booking Received

**Template Name:** `customer_appointment_booking_received`
**Category:** Utility
**Type:** Custom
**Variable Type:** Name
**Header:** None
**TTL:** 43200 seconds
**Footer:** Team ReviveReadings
**Button:** None

### Body

Hi {{customer_name}},

We've received your ReviveReadings appointment booking and payment successfully.

Preferred Date & Time: {{preferred_datetime}}
Consultation Type: {{consultation_type}}
Reference No.: {{reference_number}}

Our team will now review your booking and assign an expert.

Once confirmed, we'll share your expert details, final appointment time, and session link.

Thank you for choosing ReviveReadings.

### Variables

- `{{customer_name}}` = Customer name
- `{{preferred_datetime}}` = Preferred date and time
- `{{consultation_type}}` = Consultation type
- `{{reference_number}}` = Appointment reference number, for example `RR-APT-7K4M2Q9X`

------------------------------------------------------------------------

## 6. Customer - Report Purchase Received

**Template Name:** `customer_report_purchase_received`
**Category:** Utility
**Type:** Custom
**Variable Type:** Name
**Header:** None
**TTL:** 43200 seconds
**Footer:** Team ReviveReadings
**Button:** None

### Body

Hi {{customer_name}},

We've successfully received your ReviveReadings report order.

Report: {{report_name}}
Reference No.: {{reference_number}}
Purchase Date: {{purchase_date}}

Our team will now prepare your personalized report. Once it is ready, the report PDF will be shared with you.

No further action is required right now.

Thank you for choosing ReviveReadings.

### Variables

- `{{customer_name}}` = Customer name
- `{{report_name}}` = Report name
- `{{reference_number}}` = Report purchase reference number, for example `RR-RPT-H8N3W6LP`
- `{{purchase_date}}` = Purchase date

------------------------------------------------------------------------

## 7. Customer - Appointment Payment Cancelled

**Template Name:** `customer_appointment_payment_cancelled`
**Category:** Utility
**Type:** Custom
**Variable Type:** Name
**Header:** None
**TTL:** 3600 seconds
**Footer:** Team ReviveReadings
**Button:** None

### Body

Hi {{customer_name}},

Your ReviveReadings appointment payment was cancelled.

Reference No.: {{reference_number}}

You can try booking an appointment again whenever you're ready.

Thank you for choosing ReviveReadings.

### Variables

- `{{customer_name}}` = Customer name
- `{{reference_number}}` = Appointment reference number, for example `RR-APT-7K4M2Q9X`

------------------------------------------------------------------------

## 8. Customer - Report Payment Cancelled

**Template Name:** `customer_report_payment_cancelled`
**Category:** Utility
**Type:** Custom
**Variable Type:** Name
**Header:** None
**TTL:** 3600 seconds
**Footer:** Team ReviveReadings
**Button:** None

### Body

Hi {{customer_name}},

Your ReviveReadings report purchase payment was cancelled.

Reference No.: {{reference_number}}

You can purchase the report again whenever you're ready.

Thank you for choosing ReviveReadings.

### Variables

- `{{customer_name}}` = Customer name
- `{{reference_number}}` = Report purchase reference number, for example `RR-RPT-H8N3W6LP`

------------------------------------------------------------------------

## MSG91 Creation Checklist

- Select **Name** as the variable type.
- Set the TTL according to the recommendation written for that template.
- Add every variable exactly as written in the body.
- Keep the variable names in lowercase `snake_case`.
- Add sample values for every variable before submitting the template.
- Keep the appointment session link in the body with **Button: None**.
- If a URL button is added later, remove `{{session_link}}` from the body and map the URL to the button instead.
- Submit the template for approval and use it only after MSG91/WhatsApp approval.

Example sample values:

```text
customer_name: Rahul Sharma
expert_name: Amit Verma
appointment_datetime: 10 September 2026, 06:00 PM IST
preferred_datetime: 12 September 2026, 05:00 PM IST
consultation_type: Chat Consultation
appointment_reference_number: RR-APT-7K4M2Q9X
session_link: https://revivereadings.com/session/RR-APT-7K4M2Q9X
report_name: Birth Chart Report
report_reference_number: RR-RPT-H8N3W6LP
purchase_date: 10 September 2026
```

MSG91 references:

- https://msg91.com/help/whatsapp/how-to-create-a-template-for-whatsapp
- https://docs.msg91.com/whatsapp/send-whatsapp
