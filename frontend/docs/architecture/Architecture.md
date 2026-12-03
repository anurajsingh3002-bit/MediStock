# MediStock Architecture

`React + TypeScript + Vite + Material UI` → `Spring Boot REST API` → `MySQL`

The React frontend uses browser routing for Login, Dashboard, Medicines, Sales, Weekly Summary and Inventory Advisory. It communicates only with the Spring Boot API at `/api`. Spring Data JPA persists relational medicine, sale and application-user data to MySQL.

Sale recording is transactional: the API validates available stock, decreases the medicine quantity, then stores the sale record. Dashboard, reports and advisory data are read from the same database, so all pages show one consistent flow.
