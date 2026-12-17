import mongoose, { Schema, type Model, type Document } from "mongoose";

export const PERMISSION_KEYS = [
  "view",
  "create",
  "edit",
  "delete",
  "publish",
  "export",
  "access_private_docs",
  "manage_users",
  "manage_settings",
] as const;

export type PermissionKey = (typeof PERMISSION_KEYS)[number];

export interface IPermission extends Document {
  key: PermissionKey;
  label: string;
  description: string;
}

const PermissionSchema = new Schema<IPermission>(
  {
    key: { type: String, required: true, unique: true, enum: PERMISSION_KEYS },
    label: { type: String, required: true },
    description: { type: String, default: "" },
  },
  { timestamps: true }
);

export interface IRole extends Document {
  name: string;
  slug: string;
  description: string;
  permissions: PermissionKey[];
  isSystem: boolean;
}

const RoleSchema = new Schema<IRole>(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    description: { type: String, default: "" },
    permissions: { type: [String], enum: PERMISSION_KEYS, default: [] },
    isSystem: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export interface IAdminUser extends Document {
  name: string;
  email: string;
  passwordHash: string;
  roleSlug: string;
  roleName: string;
  customPermissions: PermissionKey[];
  isActive: boolean;
  failedLoginAttempts: number;
  lockedUntil?: Date | null;
  lastLoginAt?: Date | null;
  avatarUrl?: string;
}

const AdminUserSchema = new Schema<IAdminUser>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    roleSlug: { type: String, required: true, index: true },
    roleName: { type: String, required: true },
    customPermissions: { type: [String], enum: PERMISSION_KEYS, default: [] },
    isActive: { type: Boolean, default: true, index: true },
    failedLoginAttempts: { type: Number, default: 0 },
    lockedUntil: { type: Date, default: null },
    lastLoginAt: { type: Date, default: null },
    avatarUrl: { type: String, default: "" },
  },
  { timestamps: true }
);

export interface ISession extends Document {
  userId: mongoose.Types.ObjectId;
  tokenHash: string;
  userAgent: string;
  ipAddress: string;
  expiresAt: Date;
  revokedAt?: Date | null;
}

const SessionSchema = new Schema<ISession>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "AdminUser", required: true, index: true },
    tokenHash: { type: String, required: true, unique: true },
    userAgent: { type: String, default: "" },
    ipAddress: { type: String, default: "" },
    expiresAt: { type: Date, required: true, index: { expireAfterSeconds: 0 } },
    revokedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

export interface IActivityLog extends Document {
  actorId?: mongoose.Types.ObjectId | null;
  actorEmail: string;
  actorRole: string;
  action: string;
  module: string;
  targetId?: string;
  summary: string;
  ipAddress: string;
  metadata?: Record<string, unknown>;
}

const ActivityLogSchema = new Schema<IActivityLog>(
  {
    actorId: { type: Schema.Types.ObjectId, ref: "AdminUser", default: null, index: true },
    actorEmail: { type: String, required: true },
    actorRole: { type: String, default: "" },
    action: { type: String, required: true, index: true },
    module: { type: String, required: true, index: true },
    targetId: { type: String, default: "" },
    summary: { type: String, required: true },
    ipAddress: { type: String, default: "" },
    metadata: { type: Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

ActivityLogSchema.index({ createdAt: -1 });

export const Permission: Model<IPermission> =
  mongoose.models.Permission || mongoose.model<IPermission>("Permission", PermissionSchema);
export const Role: Model<IRole> =
  mongoose.models.Role || mongoose.model<IRole>("Role", RoleSchema);
export const AdminUser: Model<IAdminUser> =
  mongoose.models.AdminUser || mongoose.model<IAdminUser>("AdminUser", AdminUserSchema);
export const Session: Model<ISession> =
  mongoose.models.Session || mongoose.model<ISession>("Session", SessionSchema);
export const ActivityLog: Model<IActivityLog> =
  mongoose.models.ActivityLog || mongoose.model<IActivityLog>("ActivityLog", ActivityLogSchema);
