CREATE DATABASE BuildCoreDb;
GO
USE BuildCoreDb;
GO

CREATE TABLE Roles (
    Id INT IDENTITY PRIMARY KEY,
    Name NVARCHAR(100) NOT NULL UNIQUE
);

CREATE TABLE Users (
    Id INT IDENTITY PRIMARY KEY,
    FullName NVARCHAR(150) NOT NULL,
    Email NVARCHAR(150) NOT NULL UNIQUE,
    PasswordHash NVARCHAR(255) NOT NULL,
    RoleId INT NOT NULL,
    CreatedAt DATETIME2 DEFAULT SYSUTCDATETIME(),
    FOREIGN KEY (RoleId) REFERENCES Roles(Id)
);

CREATE TABLE Projects (
    Id INT IDENTITY PRIMARY KEY,
    Name NVARCHAR(200) NOT NULL,
    ClientName NVARCHAR(200),
    Location NVARCHAR(200),
    Status NVARCHAR(50) NOT NULL,
    Budget DECIMAL(18,2) NOT NULL,
    StartDate DATE,
    EndDate DATE,
    ProgressPercentage INT DEFAULT 0
);

CREATE TABLE Employees (
    Id INT IDENTITY PRIMARY KEY,
    FullName NVARCHAR(150) NOT NULL,
    Position NVARCHAR(100),
    Phone NVARCHAR(50),
    Skill NVARCHAR(150),
    ProjectId INT NULL,
    FOREIGN KEY (ProjectId) REFERENCES Projects(Id)
);

CREATE TABLE Equipment (
    Id INT IDENTITY PRIMARY KEY,
    Name NVARCHAR(150) NOT NULL,
    Category NVARCHAR(100),
    Status NVARCHAR(50),
    ProjectId INT NULL,
    LastServiceDate DATE,
    FOREIGN KEY (ProjectId) REFERENCES Projects(Id)
);

CREATE TABLE Materials (
    Id INT IDENTITY PRIMARY KEY,
    Name NVARCHAR(150) NOT NULL,
    Unit NVARCHAR(50),
    Quantity DECIMAL(18,2),
    ReorderLevel DECIMAL(18,2),
    ProjectId INT NULL,
    FOREIGN KEY (ProjectId) REFERENCES Projects(Id)
);

CREATE TABLE SafetyIncidents (
    Id INT IDENTITY PRIMARY KEY,
    ProjectId INT NOT NULL,
    Title NVARCHAR(200) NOT NULL,
    Severity NVARCHAR(50),
    Description NVARCHAR(MAX),
    IncidentDate DATETIME2 DEFAULT SYSUTCDATETIME(),
    Status NVARCHAR(50),
    FOREIGN KEY (ProjectId) REFERENCES Projects(Id)
);

CREATE TABLE Documents (
    Id INT IDENTITY PRIMARY KEY,
    ProjectId INT NOT NULL,
    Name NVARCHAR(200) NOT NULL,
    DocumentType NVARCHAR(100),
    FileUrl NVARCHAR(500),
    Version NVARCHAR(50),
    UploadedAt DATETIME2 DEFAULT SYSUTCDATETIME(),
    FOREIGN KEY (ProjectId) REFERENCES Projects(Id)
);
