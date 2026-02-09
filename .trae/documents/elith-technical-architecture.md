## 1. Architecture Design

```mermaid
graph TD
    A[User Desktop] --> B[E.L.I.T.H Core Orchestrator]
    B --> C[Local LLM Engine]
    B --> D[Agent Layer]
    D --> E[Planner]
    D --> F[Tool Router]
    D --> G[Memory Core]
    D --> H[Safety & Policy Engine]
    
    E --> I[System Modules]
    F --> I
    G --> J[Vector Database]
    H --> K[Permission Gate]
    
    I --> L[Code Engine]
    I --> M[System Control]
    I --> N[File Intelligence]
    I --> O[Web Intelligence]
    
    B --> P[Voice Processing]
    B --> Q[HUD Interface]
    
    subgraph "AI Core Layer"
        C
        D
    end
    
    subgraph "System Services"
        I
        J
        K
    end
    
    subgraph "Interface Layer"
        P
        Q
    end
```

## 2. Technology Description
- **Frontend**: Electron@25 + React@18 + TypeScript@5
- **Initialization Tool**: electron-vite
- **Backend**: Node.js@20 + Express@4
- **AI Engine**: Ollama (Local Model) + llama.cpp
- **Voice Processing**: whisper.cpp + vosk
- **Vector Database**: ChromaDB
- **System Integration**: node-powershell (Windows) + dbus (Linux)

## 3. Route Definitions
| Route | Purpose |
|-------|---------|
| / | Boot/Login screen with AI authentication |
| /dashboard | Main HUD dashboard with system monitoring |
| /code-engine | Code generation and project management interface |
| /system-control | Application launcher and system controls |
| /memory | Context viewer and knowledge base access |
| /settings | System configuration and security policies |

## 4. API Definitions

### 4.1 Core API

**Voice Command Processing**
```
POST /api/voice/process
```

Request:
| Param Name | Param Type | isRequired | Description |
|------------|------------|------------|-------------|
| audio_data | base64 | true | Base64 encoded audio stream |
| sample_rate | integer | true | Audio sample rate (Hz) |
| language | string | false | Language code (default: en-US) |

Response:
| Param Name | Param Type | Description |
|------------|------------|-------------|
| command_text | string | Transcribed command text |
| confidence | float | Recognition confidence score |
| intent | string | Classified command intent |

Example:
```json
{
  "audio_data": "base64_encoded_audio_stream...",
  "sample_rate": 16000,
  "language": "en-US"
}
```

**LLM Command Execution**
```
POST /api/llm/execute
```

Request:
| Param Name | Param Type | isRequired | Description |
|------------|------------|------------|-------------|
| command | string | true | Natural language command |
| context_id | string | false | Conversation context identifier |
| user_id | string | true | Authenticated user identifier |

Response:
| Param Name | Param Type | Description |
|------------|------------|-------------|
| execution_plan | object[] | Array of execution steps |
| safety_check | boolean | Safety validation result |
| requires_confirmation | boolean | Whether user confirmation needed |

Example:
```json
{
  "command": "Create a new React project in the workspace folder",
  "context_id": "conv_12345",
  "user_id": "user_67890"
}
```

**System Module Control**
```
POST /api/modules/execute
```

Request:
| Param Name | Param Type | isRequired | Description |
|------------|------------|------------|-------------|
| module_type | string | true | Module type (code|system|file|web) |
| action | string | true | Specific module action |
| parameters | object | true | Action parameters |

Response:
| Param Name | Param Type | Description |
|------------|------------|-------------|
| execution_id | string | Unique execution identifier |
| status | string | Execution status (pending|running|completed|failed) |
| result | object | Execution result data |

Example:
```json
{
  "module_type": "code",
  "action": "generate_project",
  "parameters": {
    "project_name": "my-react-app",
    "template": "react-vite"
  }
}
```

## 5. Server Architecture Diagram

```mermaid
graph TD
    A[Electron Frontend] --> B[API Gateway]
    B --> C[Authentication Service]
    B --> D[LLM Service]
    B --> E[Module Orchestrator]
    B --> F[Memory Service]
    
    D --> G[Ollama Engine]
    E --> H[System Module Manager]
    F --> I[ChromaDB]
    
    H --> J[Code Engine]
    H --> K[System Control]
    H --> L[File Intelligence]
    
    C --> M[Permission Gate]
    M --> N[Audit Logger]
    
    subgraph "Backend Services"
        B
        C
        D
        E
        F
    end
    
    subgraph "AI Engine"
        G
    end
    
    subgraph "Data Layer"
        I
        N
    end
```

## 6. Data Model

### 6.1 Data Model Definition
```mermaid
erDiagram
    USER ||--o{ CONVERSATION : has
    USER ||--o{ EXECUTION_LOG : creates
    CONVERSATION ||--o{ MESSAGE : contains
    EXECUTION_LOG ||--o{ EXECUTION_STEP : contains
    USER ||--o{ PREFERENCE : has
    
    USER {
        string id PK
        string username
        string role
        datetime created_at
        datetime last_login
    }
    
    CONVERSATION {
        string id PK
        string user_id FK
        string context
        datetime started_at
        datetime updated_at
    }
    
    MESSAGE {
        string id PK
        string conversation_id FK
        string sender_type
        string content
        json metadata
        datetime timestamp
    }
    
    EXECUTION_LOG {
        string id PK
        string user_id FK
        string command
        string status
        json result
        datetime started_at
        datetime completed_at
    }
    
    EXECUTION_STEP {
        string id PK
        string log_id FK
        string module_type
        string action
        json parameters
        string status
        json result
        datetime timestamp
    }
    
    PREFERENCE {
        string id PK
        string user_id FK
        string category
        json settings
        datetime updated_at
    }
```

### 6.2 Data Definition Language

**User Table (users)**
```sql
-- create table
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    username VARCHAR(100) UNIQUE NOT NULL,
    role VARCHAR(20) DEFAULT 'power_user' CHECK (role IN ('admin', 'power_user', 'guest')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    last_login TIMESTAMP WITH TIME ZONE,
    is_active BOOLEAN DEFAULT true
);

-- create index
CREATE INDEX idx_users_username ON users(username);
CREATE INDEX idx_users_role ON users(role);

-- init data
INSERT INTO users (username, role) VALUES ('admin', 'admin');
```

**Conversation Table (conversations)**
```sql
-- create table
CREATE TABLE conversations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    context TEXT,
    started_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- create index
CREATE INDEX idx_conversations_user_id ON conversations(user_id);
CREATE INDEX idx_conversations_updated_at ON conversations(updated_at DESC);
```

**Execution Log Table (execution_logs)**
```sql
-- create table
CREATE TABLE execution_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    command TEXT NOT NULL,
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'running', 'completed', 'failed', 'cancelled')),
    result JSONB,
    started_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    completed_at TIMESTAMP WITH TIME ZONE
);

-- create index
CREATE INDEX idx_execution_logs_user_id ON execution_logs(user_id);
CREATE INDEX idx_execution_logs_status ON execution_logs(status);
CREATE INDEX idx_execution_logs_started_at ON execution_logs(started_at DESC);
```

**Message Table (messages)**
```sql
-- create table
CREATE TABLE messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    conversation_id UUID REFERENCES conversations(id) ON DELETE CASCADE,
    sender_type VARCHAR(20) CHECK (sender_type IN ('user', 'assistant', 'system')),
    content TEXT NOT NULL,
    metadata JSONB,
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- create index
CREATE INDEX idx_messages_conversation_id ON messages(conversation_id);
CREATE INDEX idx_messages_timestamp ON messages(timestamp DESC);
```

**Execution Steps Table (execution_steps)**
```sql
-- create table
CREATE TABLE execution_steps (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    log_id UUID REFERENCES execution_logs(id) ON DELETE CASCADE,
    module_type VARCHAR(20) NOT NULL CHECK (module_type IN ('code', 'system', 'file', 'web')),
    action VARCHAR(100) NOT NULL,
    parameters JSONB,
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'running', 'completed', 'failed')),
    result JSONB,
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- create index
CREATE INDEX idx_execution_steps_log_id ON execution_steps(log_id);
CREATE INDEX idx_execution_steps_module_type ON execution_steps(module_type);
```

**Preferences Table (preferences)**
```sql
-- create table
CREATE TABLE preferences (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    category VARCHAR(50) NOT NULL,
    settings JSONB NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- create index
CREATE INDEX idx_preferences_user_id ON preferences(user_id);
CREATE INDEX idx_preferences_category ON preferences(category);
```