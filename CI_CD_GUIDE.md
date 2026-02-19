# CI/CD Pipeline Documentation

## Overview

This project uses GitLab CI/CD with a modular approach where each project has its own configuration file that extends the main pipeline.

## File Structure

```
shop/
├── .gitlab-ci.yml              # Main pipeline configuration
├── .gitlab-ci-shared.yml       # Shared templates and configurations
├── backend/
│   └── .gitlab-ci.yml         # Backend-specific jobs
├── frontend/
│   └── .gitlab-ci.yml         # Frontend-specific jobs
├── ui/
│   └── .gitlab-ci.yml         # UI library-specific jobs
└── backend-e2e/
    └── .gitlab-ci.yml         # E2E tests-specific jobs
```

## Pipeline Stages

### 1. Install Stage

- **Purpose**: Install dependencies
- **Jobs**: `install`
- **Duration**: ~2-3 minutes
- **Cache**: node_modules, .npm

### 2. Lint Stage

- **Purpose**: Code quality checks
- **Jobs**: `backend-lint`, `frontend-lint`, `ui-lint`
- **Duration**: ~1-2 minutes per project
- **Triggers**: Changes in respective project folders

### 3. Test Stage

- **Purpose**: Unit and integration tests
- **Jobs**: `backend-test`, `frontend-test`, `ui-test`
- **Duration**: ~3-5 minutes per project
- **Coverage**: Generates coverage reports
- **Triggers**: Changes in respective project folders

### 4. Build Stage

- **Purpose**: Compile and build applications
- **Jobs**: `backend-build`, `frontend-build`, `ui-build`
- **Duration**: ~2-4 minutes per project
- **Dependencies**: Requires lint and test to pass
- **Triggers**: Changes in respective project folders

### 5. E2E Stage

- **Purpose**: End-to-end testing
- **Jobs**: `e2e-tests`, `e2e-smoke-tests`, `e2e-regression-tests`
- **Duration**: ~5-10 minutes
- **Dependencies**: Requires backend and frontend builds
- **Triggers**: Changes in backend, frontend, or e2e folders

### 6. Security Stage

- **Purpose**: Security scanning
- **Jobs**: `security-scan`, `dependency-check`
- **Duration**: ~2-3 minutes
- **Triggers**: All merge requests and main branch

### 7. Quality Stage

- **Purpose**: Overall code quality
- **Jobs**: `code-quality`
- **Duration**: ~5-8 minutes
- **Triggers**: All merge requests and main branch

### 8. Deploy Stage

- **Purpose**: Deployment to environments
- **Jobs**: `backend-deploy`, `frontend-deploy`, `ui-publish`
- **Duration**: ~3-5 minutes per deployment
- **Triggers**: Manual trigger on main branch

## Project-Specific Jobs

### Backend Jobs

- `backend-test`: Tests unit
- `backend-deploy`: Docker deployment
- `backend-health-check`: Post-deployment health check

### Frontend Jobs

- `frontend-lighthouse`: Performance testing
- `frontend-accessibility-test`: Accessibility compliance
- `frontend-deploy`: CDN deployment
- `frontend-build-optimized`: Production and staging builds

### UI Library Jobs

- `ui-storybook`: Storybook build and test
- `ui-visual-regression`: Visual regression testing
- `ui-bundle-analysis`: Bundle size analysis
- `ui-publish`: NPM package publishing

### E2E Jobs

- `e2e-smoke-tests`: Quick smoke tests
- `e2e-regression-tests`: Full regression suite
- `e2e-performance-tests`: Performance testing
- `e2e-cross-browser`: Cross-browser compatibility

## Conditional Execution

### Merge Request Pipeline

- Only runs jobs for changed projects
- Uses `nx affected` commands
- Faster execution time
- Focused testing

### Main Branch Pipeline

- Runs all jobs
- Full test coverage
- Production builds
- Deployment ready

## Cache Strategy

### NPM Cache

- **Key**: `${CI_COMMIT_REF_SLUG}`
- **Paths**: `node_modules/`, `.npm/`
- **Expiry**: 1 week

### Nx Cache

- **Key**: `${CI_COMMIT_REF_SLUG}`
- **Paths**: `.nx/cache/`
- **Expiry**: 1 week

## Artifacts

### Coverage Reports

- **Format**: Cobertura XML
- **Location**: `coverage/{project}/cobertura-coverage.xml`
- **Expiry**: 1 week

### Build Artifacts

- **Location**: `dist/{project}/`
- **Expiry**: 1 week

### Test Reports

- **Location**: `coverage/{project}/`
- **Expiry**: 1 week

## Environment Variables

### Required Variables

- `CLOUDFRONT_DISTRIBUTION_ID`: For frontend deployment
- `AWS_ACCESS_KEY_ID`: For AWS deployments
- `AWS_SECRET_ACCESS_KEY`: For AWS deployments

### Optional Variables

- `SENTRY_DSN`: For error tracking
- `SLACK_WEBHOOK`: For notifications

## Manual Jobs

### Deployment Jobs

- `backend-deploy`: Manual trigger required
- `frontend-deploy`: Manual trigger required
- `ui-publish`: Manual trigger required

### Health Checks

- `backend-health-check`: Manual trigger required

## Troubleshooting

### Common Issues

1. **Cache Miss**: Clear cache and re-run
2. **Dependency Conflicts**: Check package-lock.json
3. **Test Failures**: Check coverage thresholds
4. **Build Failures**: Check environment variables

### Debug Commands

```bash
# Check affected projects
npx nx affected:graph

# Run specific project
npx nx run {project}:{target}

# Check dependencies
npx nx graph
```

## Performance Optimization

### Parallel Execution

- Jobs run in parallel when possible
- Matrix builds for cross-browser testing
- Distributed caching

### Selective Execution

- Only changed projects are tested
- Smart dependency detection
- Incremental builds

## Monitoring

### Pipeline Metrics

- Execution time per stage
- Success/failure rates
- Cache hit rates

### Quality Metrics

- Code coverage trends
- Security scan results
- Performance benchmarks
