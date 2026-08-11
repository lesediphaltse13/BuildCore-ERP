USE BuildCoreDb;
GO
INSERT INTO Roles (Name) VALUES ('Super Admin'),('Director'),('Project Manager'),('Site Manager'),('Foreman'),('Safety Officer'),('HR Officer'),('Finance Officer');

INSERT INTO Users (FullName, Email, PasswordHash, RoleId) VALUES
('BuildCore Admin','admin@buildcore.co.za','password123',1);

INSERT INTO Projects (Name, ClientName, Location, Status, Budget, StartDate, EndDate, ProgressPercentage) VALUES
('Pretoria Commercial Mall','Mabena Developments','Pretoria, Gauteng','Active',18500000,'2026-02-01','2026-11-30',42),
('Centurion Housing Estate','UrbanBuild SA','Centurion, Gauteng','Delayed',32000000,'2026-01-15','2026-12-15',31),
('Johannesburg Road Upgrade','Gauteng Infrastructure','Johannesburg, Gauteng','Planning',48000000,'2026-07-01','2027-03-31',5);

INSERT INTO Employees (FullName, Position, Phone, Skill, ProjectId) VALUES
('Thabo Mokoena','Foreman','0710000001','Concrete Works',1),
('Ayesha Khan','Safety Officer','0710000002','OHS Compliance',1),
('Sipho Dlamini','Site Manager','0710000003','Site Supervision',2);

INSERT INTO Equipment (Name, Category, Status, ProjectId, LastServiceDate) VALUES
('CAT Excavator 320','Excavator','Available',1,'2026-05-10'),
('Concrete Mixer Truck','Mixer','In Use',2,'2026-04-20'),
('Tower Crane TC-01','Crane','Maintenance',1,'2026-03-15');

INSERT INTO Materials (Name, Unit, Quantity, ReorderLevel, ProjectId) VALUES
('Cement 50kg','Bags',840,150,1),
('Rebar Steel','Tons',42,10,1),
('Bricks','Units',18500,3000,2);

INSERT INTO SafetyIncidents (ProjectId, Title, Severity, Description, Status) VALUES
(1,'Minor hand injury','Low','Worker received first aid after minor cut.','Closed'),
(2,'Scaffold inspection failed','Medium','Missing guard rail found during inspection.','Open');
