import { Platform, Role, User, UserPlatformRole, UserSecret, AuditLog } from '../types';

// 1. Platforms (Matches user's SQL)
export const MOCK_PLATFORMS: Platform[] = [
  { 
    platform_id: 1, 
    platform_code: 'EVAL', 
    platform_name: 'Model Evaluation', 
    description: 'System for evaluating model performance metrics.',
    client_id: 'cli_eval_998877',
    client_secret: 'sec_live_x8s7d6f5g4h3j2k1',
    callback_url: 'https://eval.ai-corp.com/auth/callback',
    status: 'active'
  },
  { 
    platform_id: 2, 
    platform_code: 'TRAIN', 
    platform_name: 'Training Submission', 
    description: 'Cluster job submission for model training.',
    client_id: 'cli_train_112233',
    client_secret: 'sec_live_m5n6b7v8c9x0z1',
    callback_url: 'https://train.internal/login/oauth2/code/unified-auth',
    status: 'development'
  },
  { 
    platform_id: 3, 
    platform_code: 'DATA', 
    platform_name: 'Data Management', 
    description: 'Dataset synchronization and versioning.',
    client_id: 'cli_data_445566',
    client_secret: 'sec_live_q1w2e3r4t5y6u7',
    callback_url: 'http://localhost:3000/api/auth/callback',
    status: 'active'
  },
];

// 2. Roles (Matches user's SQL)
export const MOCK_ROLES: Role[] = [
  { role_id: 1, role_code: 'admin', role_name: 'Administrator' },
  { role_id: 2, role_code: 'dev', role_name: 'Algorithm Engineer' },
  { role_id: 3, role_code: 'viewer', role_name: 'Observer' },
];

// 3. Users
export const MOCK_USERS: User[] = [
  { user_id: 'u-1001', username: 'zhangsan', email: 'zhangsan@ai-corp.com', is_active: true, created_at: '2023-10-01T10:00:00Z' },
  { user_id: 'u-1002', username: 'lisi', email: 'lisi@ai-corp.com', is_active: true, created_at: '2023-10-05T14:30:00Z' },
  { user_id: 'u-1003', username: 'wangwu', email: 'wangwu@ai-corp.com', is_active: false, created_at: '2023-11-12T09:15:00Z' },
  { user_id: 'u-1004', username: 'alice_dev', email: 'alice@ai-corp.com', is_active: true, created_at: '2023-12-01T11:00:00Z' },
];

// 4. User Platform Roles (The Join Table)
export const MOCK_USER_PLATFORM_ROLES: UserPlatformRole[] = [
  // Zhangsan: Admin on EVAL, Viewer on DATA
  { id: 1, user_id: 'u-1001', platform_id: 1, role_id: 1 },
  { id: 2, user_id: 'u-1001', platform_id: 3, role_id: 3 },
  // Lisi: Dev on TRAIN, Dev on EVAL
  { id: 3, user_id: 'u-1002', platform_id: 2, role_id: 2 },
  { id: 4, user_id: 'u-1002', platform_id: 1, role_id: 2 },
  // Alice: Admin on ALL
  { id: 5, user_id: 'u-1004', platform_id: 1, role_id: 1 },
  { id: 6, user_id: 'u-1004', platform_id: 2, role_id: 1 },
  { id: 7, user_id: 'u-1004', platform_id: 3, role_id: 1 },
];

// 5. Secrets
export const MOCK_SECRETS: UserSecret[] = [
  { id: 1, user_id: 'u-1001', key_name: 'OPENAI_API_KEY', key_value: 'sk-proj-...' },
  { id: 2, user_id: 'u-1002', platform_id: 2, key_name: 'HUGGINGFACE_TOKEN', key_value: 'hf_...' },
];

// 6. Audit Logs (Traffic Simulation)
const generateLogs = () => {
  const logs: AuditLog[] = [];
  const platforms = ['EVAL', 'TRAIN', 'DATA'];
  const actions: ('LOGIN' | 'TOKEN_REFRESH')[] = ['LOGIN', 'TOKEN_REFRESH', 'LOGIN', 'LOGIN'];
  const now = new Date();
  
  for (let i = 0; i < 50; i++) {
    const timeOffset = Math.floor(Math.random() * 7 * 24 * 60 * 60 * 1000); // last 7 days
    const date = new Date(now.getTime() - timeOffset);
    const user = MOCK_USERS[Math.floor(Math.random() * MOCK_USERS.length)];
    const platform = platforms[Math.floor(Math.random() * platforms.length)];
    
    logs.push({
      id: i,
      user_id: user.user_id,
      username: user.username,
      action: actions[Math.floor(Math.random() * actions.length)],
      platform_code: platform,
      timestamp: date.toISOString(),
      ip_address: `192.168.1.${Math.floor(Math.random() * 255)}`,
      status: Math.random() > 0.1 ? 'SUCCESS' : 'FAILURE'
    });
  }
  return logs.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
};

export const MOCK_AUDIT_LOGS = generateLogs();