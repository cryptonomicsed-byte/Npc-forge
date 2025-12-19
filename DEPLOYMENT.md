# Deployment Checklist - Mythics NPC Forge

## Pre-Deployment (1-2 weeks before launch)

### Code Quality
- [ ] Run `npm run lint` and fix all issues
- [ ] Test all pages in Chrome, Firefox, Safari
- [ ] Test on mobile (iOS and Android)
- [ ] Check responsive design at 320px, 768px, 1920px
- [ ] Verify all links work
- [ ] Test error states and edge cases

### Security Audit
- [ ] Remove all console.log() statements from production code
- [ ] Verify no API keys are exposed in frontend code
- [ ] Enable HTTPS only
- [ ] Set up CORS properly
- [ ] Implement rate limiting on API endpoints
- [ ] Validate all user inputs on backend
- [ ] Encrypt secrets before database storage
- [ ] Verify wallet signature validation

### Performance
- [ ] Optimize images (use WebP)
- [ ] Lazy load components
- [ ] Check Lighthouse score (target: 90+)
- [ ] Test with slow 3G network
- [ ] Optimize bundle size

### Analytics & Monitoring
- [ ] Set up Sentry for error tracking
- [ ] Set up Google Analytics or Plausible
- [ ] Create health check endpoint
- [ ] Set up alerting for errors

## Infrastructure Setup (1 week before)

### Supabase (Database)
- [ ] Create production project
- [ ] Run database migrations
- [ ] Set up Row Level Security (RLS) policies
- [ ] Configure backup schedule
- [ ] Set up database monitoring
- [ ] Create service role for backend

### Sui Blockchain
- [ ] Deploy Move contract to testnet
- [ ] Deploy Move contract to mainnet
- [ ] Get package IDs for both networks
- [ ] Set up transaction gas budget
- [ ] Test transactions end-to-end
- [ ] Create sponsorship pool for gas-less transactions (optional)

### Vercel (Hosting)
- [ ] Create Vercel account
- [ ] Link GitHub repository
- [ ] Set up production environment variables
- [ ] Configure custom domain
- [ ] Set up SSL certificate
- [ ] Enable preview deployments

### Ready Player Me
- [ ] Create partner account
- [ ] Get partner URL
- [ ] Test avatar creation flow
- [ ] Verify avatar export works

## Configuration (3 days before)

### Environment Variables
Create `.env.production.local`:

```bash
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://your-prod-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=prod_anon_key
SUPABASE_SERVICE_ROLE_KEY=prod_service_key

# Sui (Mainnet)
NEXT_PUBLIC_SUI_NETWORK=mainnet
NEXT_PUBLIC_SUI_PACKAGE_ID=0x...
NEXT_PUBLIC_MINT_COST=0.01

# Ready Player Me
NEXT_PUBLIC_RPM_PARTNER_URL=https://your-partner-url

# Analytics
NEXT_PUBLIC_SENTRY_DSN=https://...
NEXT_PUBLIC_GA_ID=G-...

# Zapier (optional)
ZAPIER_WEBHOOK_URL=https://hooks.zapier.com/...

# Email (optional)
SENDGRID_API_KEY=SG-...
```

### Vercel Configuration
Set production environment variables in Vercel dashboard:
- Copy all `.env.production.local` variables
- Set auto-deployment on main branch
- Disable auto-deployment for feature branches
- Configure preview deployments

## Pre-Launch (24 hours before)

### Testing
- [ ] Full end-to-end test on production domain
- [ ] Test wallet connection on mainnet
- [ ] Test minting with real Sui
- [ ] Test chat functionality
- [ ] Test marketplace
- [ ] Test mobile experience
- [ ] Verify email notifications work
- [ ] Test API rate limiting

### Load Testing
- [ ] Run load test with 100 concurrent users
- [ ] Run load test with 1000 concurrent users
- [ ] Monitor Supabase performance
- [ ] Monitor Vercel performance
- [ ] Check response times under load

### Backup & Recovery
- [ ] Backup database
- [ ] Document rollback procedure
- [ ] Test rollback procedure
- [ ] Have emergency contact list ready

### Legal & Compliance
- [ ] Add Terms of Service
- [ ] Add Privacy Policy
- [ ] Add Cookie Policy
- [ ] Review Sui Developer Terms
- [ ] Verify geographic restrictions

## Launch Day

### Morning (4 hours before launch)
- [ ] Final code review
- [ ] Final security audit
- [ ] Notify team of launch time
- [ ] Create status page
- [ ] Have support team ready

### 1 Hour Before
- [ ] Deploy to production
- [ ] Verify deployment successful
- [ ] Run smoke tests
- [ ] Monitor error rates
- [ ] Notify stakeholders

### Launch
- [ ] Announce on Twitter/Discord
- [ ] Send launch email
- [ ] Monitor user signups
- [ ] Monitor transactions
- [ ] Watch error logs
- [ ] Be ready to handle issues

### Post-Launch (First 24 hours)
- [ ] Monitor error rates every 30 minutes
- [ ] Monitor database performance
- [ ] Monitor API response times
- [ ] Review user feedback
- [ ] Be ready to hot-fix issues
- [ ] Keep stakeholders updated

## Post-Launch (Week 1)

### Monitoring & Stability
- [ ] Track daily active users
- [ ] Track minting success rate
- [ ] Track transaction failures
- [ ] Review error logs daily
- [ ] Monitor database query performance
- [ ] Check server response times

### User Feedback
- [ ] Monitor Discord/Twitter mentions
- [ ] Respond to bug reports
- [ ] Fix critical issues immediately
- [ ] Schedule non-critical fixes
- [ ] Document common issues
- [ ] Update FAQ

### Performance
- [ ] Optimize slow endpoints
- [ ] Add caching where needed
- [ ] Optimize database queries
- [ ] Review Lighthouse scores
- [ ] Optimize images if needed

## Post-Launch (Month 1)

### Analytics
- [ ] Review user growth trends
- [ ] Analyze retention metrics
- [ ] Review marketplace activity
- [ ] Analyze chat patterns
- [ ] Identify most popular NPCs
- [ ] Identify pain points

### Roadmap Updates
- [ ] Prioritize feature requests
- [ ] Plan Q2 updates
- [ ] Plan Q3 updates
- [ ] Communicate roadmap to community

### Documentation
- [ ] Create FAQ from support tickets
- [ ] Create video tutorials
- [ ] Write blog posts
- [ ] Document API for 3rd party devs
- [ ] Create developer docs

## Rollback Procedure

If critical issues arise:

```bash
# Option 1: Redeploy previous version
git revert <commit-hash>
git push

# Option 2: Database restore (Supabase)
# Use automated backup in Supabase dashboard
# Or restore from Zapier-triggered backup

# Option 3: Contract pause (Sui)
# Call pause_minting() in Move contract
# Requires contract ownership
```

## Post-Deployment Checklist

### Week 1-2
- [ ] Monitor stability
- [ ] Fix critical bugs
- [ ] Respond to user feedback
- [ ] Optimize performance

### Month 1
- [ ] Analyze metrics
- [ ] Plan next phase
- [ ] Document lessons learned
- [ ] Update roadmap

### Month 2-3
- [ ] Roll out new features
- [ ] Scale infrastructure if needed
- [ ] Expand marketing
- [ ] Grow community

## Success Metrics

Track these KPIs:

**User Metrics**
- Daily Active Users (DAU)
- Monthly Active Users (MAU)
- User Retention Rate (Day 7, Day 30)
- Signup Conversion Rate

**NPC Metrics**
- NPCs Minted (total)
- NPCs Minted (daily)
- Average Personality Configuration
- Average Interactions per NPC

**Transaction Metrics**
- Successful Mints (%)
- Transaction Failures (%)
- Average Transaction Time
- Gas Spent (total SUI)

**Marketplace Metrics**
- NPCs Listed
- NPCs Sold
- Average Sale Price
- Transaction Volume (SUI)

**Technical Metrics**
- API Response Time (p95)
- Error Rate
- Database Query Time (p95)
- Uptime (%)

## Emergency Contacts

- **Developer**: [name] - [phone]
- **DevOps**: [name] - [phone]
- **Legal**: [name] - [phone]
- **Support**: [name] - [phone]

---

For questions, refer to:
- SETUP.md for detailed configuration
- ARCHITECTURE.md for system design
- README.md for feature overview
