import { z } from "zod";

export const SearchResultPlayerSchema = z.object({
  Id: z.string(),
  Name: z.string(),
  GuildId: z.string().nullable().optional(),
  GuildName: z.string().nullable().optional(),
  AllianceName: z.string().nullable().optional(),
  Avatar: z.string().optional(),
  AvatarRing: z.string().optional(),
  KillFame: z.number().optional(),
  DeathFame: z.number().optional(),
  FameRatio: z.number().optional(),
  totalKills: z.number().optional(),
  gvgKills: z.number().optional(),
  gvgWon: z.number().optional(),
});

export const SearchResultGuildSchema = z.object({
  Id: z.string(),
  Name: z.string(),
  AllianceId: z.string().nullable().optional(),
  AllianceName: z.string().nullable().optional(),
  KillFame: z.number().optional(),
  DeathFame: z.number().optional(),
});

export const SearchResponseSchema = z.object({
  players: z.array(SearchResultPlayerSchema),
  guilds: z.array(SearchResultGuildSchema),
});

export type SearchResponse = z.infer<typeof SearchResponseSchema>;

export const PlayerStatsSchema = z.object({
  Id: z.string(),
  Name: z.string(),
  GuildId: z.string().nullable().optional(),
  GuildName: z.string().nullable().optional(),
  AllianceName: z.string().nullable().optional(),
  AllianceTag: z.string().nullable().optional(),
  Avatar: z.string().optional(),
  AvatarRing: z.string().optional(),
  DeathFame: z.number(),
  KillFame: z.number(),
  FameRatio: z.number().optional(),
  PveFame: z.number().optional(),
  GatheringFame: z.number().optional(),
  CraftingFame: z.number().optional(),
  FishingFame: z.number().optional(),
  FarmingFame: z.number().optional(),
  Timestamp: z.string().optional(),
});

export type PlayerStats = z.infer<typeof PlayerStatsSchema>;

export const EquipmentSlotSchema = z.object({
  Type: z.string().nullable().optional(),
  Count: z.number().optional(),
  Quality: z.number().optional(),
  ActiveSpells: z.array(z.string()).optional(),
  PassiveSpells: z.array(z.string()).optional(),
});

export const LoadoutSchema = z.object({
  MainHand: EquipmentSlotSchema.optional(),
  OffHand: EquipmentSlotSchema.optional(),
  Head: EquipmentSlotSchema.optional(),
  Armor: EquipmentSlotSchema.optional(),
  Shoes: EquipmentSlotSchema.optional(),
  Bag: EquipmentSlotSchema.optional(),
  Cape: EquipmentSlotSchema.optional(),
  Mount: EquipmentSlotSchema.optional(),
  Potion: EquipmentSlotSchema.optional(),
  Food: EquipmentSlotSchema.optional(),
});

export type Loadout = z.infer<typeof LoadoutSchema>;

export const KillEventSchema = z.object({
  EventId: z.number(),
  TimeStamp: z.string(),
  Version: z.number().optional(),
  Killer: z.object({
    Id: z.string(),
    Name: z.string(),
    GuildName: z.string().nullable().optional(),
    AllianceName: z.string().nullable().optional(),
    Equipment: LoadoutSchema.optional(),
    AverageItemPower: z.number().optional(),
  }),
  Victim: z.object({
    Id: z.string(),
    Name: z.string(),
    GuildName: z.string().nullable().optional(),
    AllianceName: z.string().nullable().optional(),
    Equipment: LoadoutSchema.optional(),
    AverageItemPower: z.number().optional(),
  }),
  TotalVictimKillFame: z.number(),
  Location: z.string().nullable().optional(),
});

export type KillEvent = z.infer<typeof KillEventSchema>;

export const KillEventsResponseSchema = z.array(KillEventSchema);

export const GuildSchema = z.object({
  Id: z.string(),
  Name: z.string(),
  AllianceId: z.string().nullable().optional(),
  AllianceName: z.string().nullable().optional(),
  AllianceTag: z.string().nullable().optional(),
  KillFame: z.number(),
  DeathFame: z.number(),
  AttacksWon: z.number().optional(),
  DefensesWon: z.number().optional(),
  MemberCount: z.number().optional(),
  Founded: z.string().optional(),
});

export type Guild = z.infer<typeof GuildSchema>;

export const GuildMemberSchema = z.object({
  Id: z.string(),
  Name: z.string(),
  GuildName: z.string().optional(),
  KillFame: z.number().optional(),
  DeathFame: z.number().optional(),
});

export type GuildMember = z.infer<typeof GuildMemberSchema>;
