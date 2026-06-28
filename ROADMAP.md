# Numeroogy iOS Roadmap

## iOS Setup
- [x] Apple Developer account enrolled
- [x] Xcode installed
- [x] CocoaPods installed
- [x] Expo project created (`numerology-native`)
- [x] All screens ported to React Native
- [x] Supabase project created and schema deployed
- [x] App running on iOS simulator
- [ ] Add native date picker for DOB inputs (replace plain TextInput)
- [ ] App icon (1024×1024px PNG, no transparency)
- [ ] Splash screen asset
- [ ] TestFlight build via EAS
- [ ] Apple Developer account ($99/year) — required for TestFlight + App Store

## Blocking — App Store will reject without these
- [ ] Privacy Policy — public URL required on App Store listing
- [ ] Terms of Service — required for social + UGC features
- [ ] Account deletion flow — Apple mandates in-app delete since 2023
- [ ] Age gate — block users under 13 (COPPA), DOB is collected so it can be calculated
- [ ] Sign out button — currently missing
- [ ] Privacy Nutrition Labels — accurately declare name, DOB, email, UGC in App Store Connect

## Content Moderation — likely rejection without these
- [ ] Report button on comments — Apple guideline 1.2 for UGC apps
- [ ] Block user feature — same guideline
- [ ] Content rules in Terms of Service — prohibited content defined

## Legal Compliance
- [ ] Consent checkbox at signup — GDPR requires explicit consent before collecting name/DOB
- [ ] Download my data — GDPR/CCPA right to portability
- [ ] Edit profile — GDPR right to rectification (no way to fix name/DOB post-onboarding)
- [ ] Data Processing Agreement with Supabase — required under GDPR
- [ ] Entertainment disclaimer — numerology is not professional advice

## Security
- [ ] Restrict `find_user_by_email` RPC — currently returns any user's full name to any logged-in user; should return ID only
