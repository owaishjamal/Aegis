# Supabase Email Templates for Aegis 2.0

## Confirm Signup Email

### Subject:
```
Welcome to Aegis 2.0 - Confirm Your Account
```

### Body (HTML):
```html
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f5f5f5;">
  <div style="background: linear-gradient(135deg, #3b82f6 0%, #6366f1 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
    <h1 style="color: white; margin: 0; font-size: 28px; font-weight: 700;">Aegis 2.0</h1>
    <p style="color: rgba(255, 255, 255, 0.9); margin: 5px 0 0 0; font-size: 14px;">Personal AI Banking Advocate</p>
  </div>
  
  <div style="background: white; padding: 40px; border-radius: 0 0 10px 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
    <h2 style="color: #1f2937; margin-top: 0; font-size: 24px; font-weight: 600;">Welcome! Confirm Your Email</h2>
    
    <p style="color: #4b5563; font-size: 16px; margin: 20px 0;">
      Thank you for signing up for Aegis 2.0! We're excited to help you understand and control your AI-driven banking decisions.
    </p>
    
    <p style="color: #4b5563; font-size: 16px; margin: 20px 0;">
      To get started, please confirm your email address by clicking the button below:
    </p>
    
    <div style="text-align: center; margin: 30px 0;">
      <a href="{{ .ConfirmationURL }}" style="display: inline-block; background: linear-gradient(135deg, #3b82f6 0%, #6366f1 100%); color: white; text-decoration: none; padding: 14px 32px; border-radius: 8px; font-weight: 600; font-size: 16px; box-shadow: 0 4px 6px rgba(59, 130, 246, 0.3);">
        Confirm Email Address
      </a>
    </div>
    
    <p style="color: #6b7280; font-size: 14px; margin: 30px 0 0 0; padding-top: 20px; border-top: 1px solid #e5e7eb;">
      If the button doesn't work, copy and paste this link into your browser:
    </p>
    <p style="color: #3b82f6; font-size: 12px; word-break: break-all; margin: 10px 0;">
      {{ .ConfirmationURL }}
    </p>
    
    <div style="background: #f0f9ff; border-left: 4px solid #3b82f6; padding: 15px; margin: 25px 0; border-radius: 4px;">
      <p style="color: #1e40af; font-size: 14px; margin: 0; font-weight: 500;">
        🔒 Security Note: This link will expire in 24 hours. If you didn't create an account, you can safely ignore this email.
      </p>
    </div>
  </div>
  
  <div style="text-align: center; padding: 20px; color: #6b7280; font-size: 12px;">
    <p style="margin: 5px 0;">© 2024 Aegis 2.0 - Personal AI Banking Advocate</p>
    <p style="margin: 5px 0;">Transparent. Trustworthy. Yours.</p>
  </div>
</body>
</html>
```

---

## Magic Link Email

### Subject:
```
Your Aegis 2.0 Sign-In Link
```

### Body (HTML):
```html
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f5f5f5;">
  <div style="background: linear-gradient(135deg, #3b82f6 0%, #6366f1 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
    <h1 style="color: white; margin: 0; font-size: 28px; font-weight: 700;">Aegis 2.0</h1>
    <p style="color: rgba(255, 255, 255, 0.9); margin: 5px 0 0 0; font-size: 14px;">Personal AI Banking Advocate</p>
  </div>
  
  <div style="background: white; padding: 40px; border-radius: 0 0 10px 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
    <h2 style="color: #1f2937; margin-top: 0; font-size: 24px; font-weight: 600;">Sign In to Your Account</h2>
    
    <p style="color: #4b5563; font-size: 16px; margin: 20px 0;">
      Click the button below to securely sign in to your Aegis 2.0 account:
    </p>
    
    <div style="text-align: center; margin: 30px 0;">
      <a href="{{ .ConfirmationURL }}" style="display: inline-block; background: linear-gradient(135deg, #3b82f6 0%, #6366f1 100%); color: white; text-decoration: none; padding: 14px 32px; border-radius: 8px; font-weight: 600; font-size: 16px; box-shadow: 0 4px 6px rgba(59, 130, 246, 0.3);">
        Sign In Now
      </a>
    </div>
    
    <p style="color: #6b7280; font-size: 14px; margin: 30px 0 0 0; padding-top: 20px; border-top: 1px solid #e5e7eb;">
      Or copy and paste this link:
    </p>
    <p style="color: #3b82f6; font-size: 12px; word-break: break-all; margin: 10px 0;">
      {{ .ConfirmationURL }}
    </p>
    
    <div style="background: #fef3c7; border-left: 4px solid #f59e0b; padding: 15px; margin: 25px 0; border-radius: 4px;">
      <p style="color: #92400e; font-size: 14px; margin: 0;">
        ⚠️ This link expires in 1 hour. If you didn't request this, please ignore this email.
      </p>
    </div>
  </div>
  
  <div style="text-align: center; padding: 20px; color: #6b7280; font-size: 12px;">
    <p style="margin: 5px 0;">© 2024 Aegis 2.0 - Personal AI Banking Advocate</p>
  </div>
</body>
</html>
```

---

## Reset Password Email

### Subject:
```
Reset Your Aegis 2.0 Password
```

### Body (HTML):
```html
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f5f5f5;">
  <div style="background: linear-gradient(135deg, #3b82f6 0%, #6366f1 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
    <h1 style="color: white; margin: 0; font-size: 28px; font-weight: 700;">Aegis 2.0</h1>
    <p style="color: rgba(255, 255, 255, 0.9); margin: 5px 0 0 0; font-size: 14px;">Personal AI Banking Advocate</p>
  </div>
  
  <div style="background: white; padding: 40px; border-radius: 0 0 10px 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
    <h2 style="color: #1f2937; margin-top: 0; font-size: 24px; font-weight: 600;">Reset Your Password</h2>
    
    <p style="color: #4b5563; font-size: 16px; margin: 20px 0;">
      We received a request to reset your password for your Aegis 2.0 account.
    </p>
    
    <p style="color: #4b5563; font-size: 16px; margin: 20px 0;">
      Click the button below to create a new password:
    </p>
    
    <div style="text-align: center; margin: 30px 0;">
      <a href="{{ .ConfirmationURL }}" style="display: inline-block; background: linear-gradient(135deg, #3b82f6 0%, #6366f1 100%); color: white; text-decoration: none; padding: 14px 32px; border-radius: 8px; font-weight: 600; font-size: 16px; box-shadow: 0 4px 6px rgba(59, 130, 246, 0.3);">
        Reset Password
      </a>
    </div>
    
    <p style="color: #6b7280; font-size: 14px; margin: 30px 0 0 0; padding-top: 20px; border-top: 1px solid #e5e7eb;">
      Or use this link:
    </p>
    <p style="color: #3b82f6; font-size: 12px; word-break: break-all; margin: 10px 0;">
      {{ .ConfirmationURL }}
    </p>
    
    <div style="background: #fee2e2; border-left: 4px solid #ef4444; padding: 15px; margin: 25px 0; border-radius: 4px;">
      <p style="color: #991b1b; font-size: 14px; margin: 0; font-weight: 500;">
        🔒 Security Alert: If you didn't request a password reset, please ignore this email. Your password will remain unchanged.
      </p>
    </div>
    
    <p style="color: #6b7280; font-size: 14px; margin: 20px 0 0 0;">
      This link will expire in 1 hour for your security.
    </p>
  </div>
  
  <div style="text-align: center; padding: 20px; color: #6b7280; font-size: 12px;">
    <p style="margin: 5px 0;">© 2024 Aegis 2.0 - Personal AI Banking Advocate</p>
    <p style="margin: 5px 0;">Your security is our priority.</p>
  </div>
</body>
</html>
```

---

## How to Use These Templates

1. Go to your Supabase Dashboard
2. Navigate to **Authentication** → **Email Templates**
3. Select the template you want to update (Confirm signup, Magic link, Reset password, etc.)
4. Copy the **Subject** and paste it into the Subject field
5. Copy the **Body (HTML)** and paste it into the Body field
6. Click **Save**

## Features of These Templates

✅ **Professional Design** - Matches Aegis 2.0 branding with gradient header
✅ **Mobile Responsive** - Works on all devices
✅ **Clear Call-to-Action** - Prominent buttons for actions
✅ **Security Messaging** - Includes expiration notices and security warnings
✅ **Fallback Links** - Plain text links if buttons don't work
✅ **Brand Consistency** - Uses Aegis 2.0 colors and messaging

## Customization

You can customize:
- Colors: Change the gradient colors (`#3b82f6` and `#6366f1`) to match your brand
- Copy: Adjust the messaging to match your tone
- Logo: Add an image logo in the header if desired

