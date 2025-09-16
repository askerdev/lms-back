export type TCommonConfigs = {
  port: number;
  type: string;
  origin: string | string[];
};

export type TAuthConfigs = {
  jwtSecret: string;
  jwtTtl: number;
  jwtRefreshSecret: string;
  jwtRefreshTtl: number;
};

export type TDatabaseConfigs = {
  type: string;
  host: string;
  port: number;
  username: string;
  password: string;
  name: string;
};

export type TRedisConfigs = {
  host: string;
  port: number;
  password: string;
};

export type TAdminConfigs = {
  email: string;
  password: string;
};

export type TYookassaConfigs = {
  id: string;
  secret: string;
};
