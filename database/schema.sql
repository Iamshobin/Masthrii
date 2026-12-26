-- Generated from the migrations. For reference.

CREATE TABLE projects (
	id VARCHAR(64) NOT NULL, 
	"projectName" VARCHAR(200) NOT NULL, 
	"buildingType" VARCHAR(100) NOT NULL, 
	"areaNum" INTEGER NOT NULL, 
	floors INTEGER NOT NULL, 
	"monthsNum" DOUBLE NOT NULL, 
	location VARCHAR(200) NOT NULL, 
	"scheduleLocked" BOOLEAN NOT NULL, 
	"createdAt" VARCHAR NOT NULL, 
	CONSTRAINT pk_projects PRIMARY KEY (id), 
	CONSTRAINT ck_projects_area CHECK ("areaNum" > 0), 
	CONSTRAINT ck_projects_months CHECK ("monthsNum" > 0), 
	CONSTRAINT ck_projects_floors CHECK (floors BETWEEN 1 AND 100)
);

CREATE TABLE users (
	id INTEGER NOT NULL, 
	email VARCHAR(200) NOT NULL, 
	"employeeId" VARCHAR(40) NOT NULL, 
	name VARCHAR(120) NOT NULL, 
	role VARCHAR(40) NOT NULL, 
	"passwordHash" VARCHAR(200) NOT NULL, 
	CONSTRAINT pk_users PRIMARY KEY (id), 
	CONSTRAINT ck_users_role CHECK (role IN ('Project Manager', 'Site Engineer')), 
	CONSTRAINT uq_users_email UNIQUE (email), 
	CONSTRAINT "uq_users_employeeId" UNIQUE ("employeeId")
);

CREATE TABLE daily_logs (
	summary VARCHAR NOT NULL, 
	"progressPercent" DOUBLE, 
	"workersCount" INTEGER, 
	"completedCount" INTEGER, 
	"totalCount" INTEGER, 
	"photoUri" VARCHAR, 
	site VARCHAR, 
	id VARCHAR(64) NOT NULL, 
	"projectId" VARCHAR(64) NOT NULL, 
	"userId" INTEGER NOT NULL, 
	"clientId" VARCHAR(100), 
	"createdAt" VARCHAR NOT NULL, 
	CONSTRAINT pk_daily_logs PRIMARY KEY (id), 
	CONSTRAINT ck_daily_logs_tasks CHECK ("completedCount" >= 0 AND "totalCount" >= 0), 
	CONSTRAINT ck_daily_logs_progress CHECK ("progressPercent" BETWEEN 0 AND 100), 
	CONSTRAINT ck_daily_logs_workers CHECK ("workersCount" >= 0), 
	CONSTRAINT "fk_daily_logs_projectId" FOREIGN KEY("projectId") REFERENCES projects (id) ON DELETE CASCADE, 
	CONSTRAINT "fk_daily_logs_userId" FOREIGN KEY("userId") REFERENCES users (id) ON DELETE RESTRICT, 
	CONSTRAINT "uq_daily_logs_userId_clientId" UNIQUE ("userId", "clientId")
);

CREATE TABLE quality_issues (
	zone VARCHAR NOT NULL, 
	title VARCHAR NOT NULL, 
	severity VARCHAR NOT NULL, 
	notes VARCHAR NOT NULL, 
	"photoUri" VARCHAR, 
	status VARCHAR NOT NULL, 
	"resolvedAt" VARCHAR, 
	id VARCHAR(64) NOT NULL, 
	"projectId" VARCHAR(64) NOT NULL, 
	"userId" INTEGER NOT NULL, 
	"clientId" VARCHAR(100), 
	"createdAt" VARCHAR NOT NULL, 
	CONSTRAINT pk_quality_issues PRIMARY KEY (id), 
	CONSTRAINT ck_quality_issues_severity CHECK (severity IN ('Low', 'Medium', 'High')), 
	CONSTRAINT ck_quality_issues_status CHECK (status IN ('OPEN', 'IN_REVIEW', 'RESOLVED')), 
	CONSTRAINT "fk_quality_issues_projectId" FOREIGN KEY("projectId") REFERENCES projects (id) ON DELETE CASCADE, 
	CONSTRAINT "fk_quality_issues_userId" FOREIGN KEY("userId") REFERENCES users (id) ON DELETE RESTRICT, 
	CONSTRAINT "uq_quality_issues_userId_clientId" UNIQUE ("userId", "clientId")
);

CREATE TABLE recoveries (
	"delayDays" DOUBLE NOT NULL, 
	"recoveryDays" DOUBLE NOT NULL, 
	"appliedCount" INTEGER NOT NULL, 
	strategy VARCHAR NOT NULL, 
	actions JSON NOT NULL, 
	id VARCHAR(64) NOT NULL, 
	"projectId" VARCHAR(64) NOT NULL, 
	"userId" INTEGER NOT NULL, 
	"clientId" VARCHAR(100), 
	"createdAt" VARCHAR NOT NULL, 
	CONSTRAINT pk_recoveries PRIMARY KEY (id), 
	CONSTRAINT ck_recoveries_days CHECK ("delayDays" >= 0 AND "recoveryDays" >= 0), 
	CONSTRAINT "fk_recoveries_projectId" FOREIGN KEY("projectId") REFERENCES projects (id) ON DELETE CASCADE, 
	CONSTRAINT "fk_recoveries_userId" FOREIGN KEY("userId") REFERENCES users (id) ON DELETE RESTRICT, 
	CONSTRAINT "uq_recoveries_userId_clientId" UNIQUE ("userId", "clientId")
);

CREATE INDEX "ix_daily_logs_projectId_createdAt" ON daily_logs ("projectId", "createdAt");

CREATE INDEX "ix_quality_issues_projectId_createdAt" ON quality_issues ("projectId", "createdAt");

CREATE INDEX "ix_recoveries_projectId_createdAt" ON recoveries ("projectId", "createdAt");

