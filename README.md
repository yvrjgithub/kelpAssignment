# CSV to JSON Converter API

A production-quality Node.js API built with Express that converts CSV files to JSON and stores data in PostgreSQL with custom parsing logic.

## Features

- **Custom CSV Parser**: Built from scratch without using external CSV parsing libraries
- **Nested Object Support**: Handles dot notation (e.g., `address.city`) with infinite depth
- **PostgreSQL Integration**: Stores data in a structured database table
- **Age Distribution Report**: Automatically calculates and displays user age distribution
- **Production Ready**: Includes error handling, validation, and clean architecture

## Project Structure

```
csv-to-json-api/
├── src/
│   ├── config/
│   │   └── database.js          # Database configuration and queries
│   ├── routes/
│   │   └── csv.routes.js        # API route handlers
│   ├── services/
│   │   └── csvService.js        # Business logic for CSV processing
│   ├── utils/
│   │   └── csvParser.js         # Custom CSV parser implementation
│   └── index.js                 # Application entry point
├── data/
│   └── users.csv                # Sample CSV file
├── .env.example                 # Environment variables template
├── package.json
└── README.md
```

## Prerequisites

- Node.js (v14 or higher)
- PostgreSQL (v12 or higher)
- npm or yarn

## Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd csv-to-json-api
```

2. Install dependencies:
```bash
npm install
```

3. Set up PostgreSQL database:
```sql
CREATE DATABASE csv_converter;
```

4. Configure environment variables:
```bash
cp .env.example .env
```

Edit `.env` with your configuration:
```env
PORT=3000
DB_HOST=localhost
DB_PORT=5432
DB_NAME=csv_converter
DB_USER=postgres
DB_PASSWORD=your_password
CSV_FILE_PATH=./data/users.csv
```

5. Create the data directory and add your CSV file:
```bash
mkdir -p data
# Place your users.csv file in the data directory
```

## Usage

### Start the server:

```bash
# Development mode with auto-reload
npm run dev

# Production mode
npm start
```

### API Endpoints

#### 1. Health Check
```bash
GET /health
```
Response:
```json
{
  "status": "OK",
  "message": "CSV to JSON API is running"
}
```

#### 2. Process CSV File
```bash
POST /api/csv/process
```
This endpoint:
- Reads the CSV file from the configured location
- Parses it using custom logic
- Transforms data to match database schema
- Inserts records into PostgreSQL
- Prints age distribution report to console

Response:
```json
{
  "success": true,
  "recordsParsed": 20,
  "recordsInserted": 20,
  "ageDistribution": {
    "< 20": 10,
    "20 to 40": 45,
    "40 to 60": 35,
    "> 60": 10
  }
}
```

#### 3. Clear Users
```bash
DELETE /api/csv/clear
```
Removes all users from the database.

## CSV File Format

The CSV file must follow this format:

- First line contains headers (property names)
- Use dot notation for nested properties (e.g., `name.firstName`, `address.city`)
- Mandatory fields: `name.firstName`, `name.lastName`, `age`
- All sub-properties of a complex property should be placed next to each other

Example:
```csv
name.firstName,name.lastName,age,address.line1,address.city,address.state,gender
Rohit,Prasad,35,A-563 Rakshak Society,Pune,Maharashtra,male
```

## Database Schema

```sql
CREATE TABLE public.users (
  id SERIAL4 NOT NULL PRIMARY KEY,
  name VARCHAR NOT NULL,           -- firstName + lastName
  age INT4 NOT NULL,
  address JSONB NULL,              -- Address object as JSON
  additional_info JSONB NULL       -- Other fields as JSON
);
```

## Key Implementation Details

### Custom CSV Parser
- Handles quoted values containing commas
- Supports nested objects with unlimited depth
- Validates data integrity
- Memory-efficient for large files

### Data Transformation
- Mandatory fields (`name.firstName`, `name.lastName`, `age`) are mapped to dedicated columns
- `address` object is stored as JSONB
- All other properties go into `additional_info` as JSONB

### Age Distribution
Age groups are calculated as:
- **< 20**: Below 20 years
- **20 to 40**: 20 to 40 years (inclusive)
- **40 to 60**: Above 40 to 60 years (inclusive)
- **> 60**: Above 60 years

## Performance Considerations

- Uses connection pooling for database operations
- Transaction-based inserts for data integrity
- Efficient string parsing without regex overhead
- Handles files with 50,000+ records

## Error Handling

- Database connection failures
- Invalid CSV format
- Missing mandatory fields
- File read errors
- Data type mismatches

## Assumptions

1. CSV files are UTF-8 encoded
2. First line always contains headers
3. Empty lines in CSV are skipped
4. If a row has mismatched columns, it's logged and skipped
5. Age values must be integers
6. All sub-properties of a complex property are grouped together in the CSV

## Testing

Example curl commands:

```bash
# Health check
curl http://localhost:3000/health

# Process CSV
curl -X POST http://localhost:3000/api/csv/process

# Clear users
curl -X DELETE http://localhost:3000/api/csv/clear
```

## Sample Output

When processing CSV, the console displays:

```
=== Starting CSV Processing ===
Reading file: ./data/users.csv
Parsed 20 records in 15ms
Transformed data for database
Inserted 20 records in 45ms

=== Age Distribution Report ===
Age-Group    % Distribution
─────────────────────────────
< 20         10
20 to 40     45
40 to 60     35
> 60         10
=================================
```

## Development

```bash
# Install dependencies
npm install

# Run in development mode (auto-reload)
npm run dev

# Run in production mode
npm start
```


## Author

Built for Kelp Global Coding Challenge
