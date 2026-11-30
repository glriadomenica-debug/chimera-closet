# ChimeraCloset Database Setup Script
# Run this in PowerShell after installing PostgreSQL

Write-Host "🧵 ChimeraCloset Database Setup" -ForegroundColor Cyan
Write-Host "================================" -ForegroundColor Cyan
Write-Host ""

# Check if PostgreSQL is installed
Write-Host "Checking PostgreSQL installation..." -ForegroundColor Yellow
try {
    $psqlVersion = psql --version
    Write-Host "✅ PostgreSQL found: $psqlVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ PostgreSQL not found!" -ForegroundColor Red
    Write-Host "Please install PostgreSQL from: https://www.postgresql.org/download/windows/" -ForegroundColor Red
    exit 1
}

# Check if PostgreSQL service is running
Write-Host ""
Write-Host "Checking PostgreSQL service..." -ForegroundColor Yellow
$service = Get-Service postgresql* -ErrorAction SilentlyContinue | Where-Object {$_.Status -eq 'Running'}
if ($service) {
    Write-Host "✅ PostgreSQL service is running: $($service.Name)" -ForegroundColor Green
} else {
    Write-Host "⚠️  PostgreSQL service not running" -ForegroundColor Red
    Write-Host "Attempting to start..." -ForegroundColor Yellow
    try {
        $allServices = Get-Service postgresql*
        if ($allServices) {
            Start-Service $allServices[0].Name
            Write-Host "✅ Service started successfully" -ForegroundColor Green
        } else {
            Write-Host "❌ No PostgreSQL service found" -ForegroundColor Red
            exit 1
        }
    } catch {
        Write-Host "❌ Failed to start service. Please start manually." -ForegroundColor Red
        exit 1
    }
}

# Get database credentials
Write-Host ""
Write-Host "Database Credentials" -ForegroundColor Yellow
Write-Host "-------------------" -ForegroundColor Yellow
$username = Read-Host "Enter PostgreSQL username (default: postgres)"
if ([string]::IsNullOrWhiteSpace($username)) {
    $username = "postgres"
}

$password = Read-Host "Enter PostgreSQL password" -AsSecureString
$passwordPlain = [Runtime.InteropServices.Marshal]::PtrToStringAuto(
    [Runtime.InteropServices.Marshal]::SecureStringToBSTR($password)
)

$dbName = "chimera_closet"
$port = "5432"
$host = "localhost"

# Test connection
Write-Host ""
Write-Host "Testing database connection..." -ForegroundColor Yellow
$env:PGPASSWORD = $passwordPlain
try {
    $result = psql -U $username -h $host -p $port -d postgres -c "SELECT version();" 2>&1
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✅ Database connection successful" -ForegroundColor Green
    } else {
        Write-Host "❌ Connection failed. Please check your credentials." -ForegroundColor Red
        Write-Host $result -ForegroundColor Red
        exit 1
    }
} catch {
    Write-Host "❌ Connection failed: $_" -ForegroundColor Red
    exit 1
}

# Check if database exists
Write-Host ""
Write-Host "Checking if database '$dbName' exists..." -ForegroundColor Yellow
$dbExists = psql -U $username -h $host -p $port -d postgres -tAc "SELECT 1 FROM pg_database WHERE datname='$dbName';" 2>&1

if ($dbExists -eq "1") {
    Write-Host "⚠️  Database '$dbName' already exists" -ForegroundColor Yellow
    $overwrite = Read-Host "Do you want to drop and recreate it? (yes/no)"
    if ($overwrite -eq "yes") {
        Write-Host "Dropping existing database..." -ForegroundColor Yellow
        psql -U $username -h $host -p $port -d postgres -c "DROP DATABASE IF EXISTS $dbName;" 2>&1 | Out-Null
        Write-Host "✅ Database dropped" -ForegroundColor Green
    } else {
        Write-Host "Using existing database..." -ForegroundColor Yellow
    }
}

# Create database
if ($dbExists -ne "1" -or $overwrite -eq "yes") {
    Write-Host ""
    Write-Host "Creating database '$dbName'..." -ForegroundColor Yellow
    $createResult = psql -U $username -h $host -p $port -d postgres -c "CREATE DATABASE $dbName;" 2>&1
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✅ Database created successfully" -ForegroundColor Green
    } else {
        Write-Host "❌ Failed to create database" -ForegroundColor Red
        Write-Host $createResult -ForegroundColor Red
        exit 1
    }
}

# Create .env file
Write-Host ""
Write-Host "Creating .env file..." -ForegroundColor Yellow
$databaseUrl = "DATABASE_URL=`"postgresql://${username}:${passwordPlain}@${host}:${port}/${dbName}?schema=public`""

if (Test-Path ".env") {
    $overwriteEnv = Read-Host ".env file already exists. Overwrite? (yes/no)"
    if ($overwriteEnv -eq "yes") {
        $databaseUrl | Out-File -FilePath ".env" -Encoding UTF8
        Write-Host "✅ .env file created" -ForegroundColor Green
    } else {
        Write-Host "⚠️  Keeping existing .env file" -ForegroundColor Yellow
    }
} else {
    $databaseUrl | Out-File -FilePath ".env" -Encoding UTF8
    Write-Host "✅ .env file created" -ForegroundColor Green
}

# Generate Prisma Client
Write-Host ""
Write-Host "Generating Prisma Client..." -ForegroundColor Yellow
npm run db:generate
if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ Prisma Client generated" -ForegroundColor Green
} else {
    Write-Host "❌ Failed to generate Prisma Client" -ForegroundColor Red
    exit 1
}

# Push schema to database
Write-Host ""
Write-Host "Pushing schema to database..." -ForegroundColor Yellow
npm run db:push
if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ Schema pushed successfully" -ForegroundColor Green
} else {
    Write-Host "❌ Failed to push schema" -ForegroundColor Red
    exit 1
}

# Seed database
Write-Host ""
Write-Host "Seeding database with 45 fashion items..." -ForegroundColor Yellow
npm run db:seed
if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ Database seeded successfully" -ForegroundColor Green
} else {
    Write-Host "❌ Failed to seed database" -ForegroundColor Red
    exit 1
}

# Verify data
Write-Host ""
Write-Host "Verifying data..." -ForegroundColor Yellow
$count = psql -U $username -h $host -p $port -d $dbName -tAc "SELECT COUNT(*) FROM \"ClothingItem\";" 2>&1

if ($count -eq "45") {
    Write-Host "✅ Verification passed: 45 items in database" -ForegroundColor Green
} else {
    Write-Host "⚠️  Warning: Expected 45 items, found $count" -ForegroundColor Yellow
}

# Summary
Write-Host ""
Write-Host "================================" -ForegroundColor Cyan
Write-Host "✅ Database Setup Complete!" -ForegroundColor Green
Write-Host "================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Database Details:" -ForegroundColor Cyan
Write-Host "  • Name: $dbName" -ForegroundColor White
Write-Host "  • Host: $host:$port" -ForegroundColor White
Write-Host "  • Username: $username" -ForegroundColor White
Write-Host "  • Items: $count fashion items" -ForegroundColor White
Write-Host ""
Write-Host "Next Steps:" -ForegroundColor Cyan
Write-Host "  1. Run tests: npm test" -ForegroundColor White
Write-Host "  2. Start server: npm run dev" -ForegroundColor White
Write-Host "  3. Open: http://localhost:3000" -ForegroundColor White
Write-Host ""

# Clean up password from environment
$env:PGPASSWORD = ""
