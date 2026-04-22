import z from 'zod';

const syncGroupSchema = z
  .object({
    sync_members: z.string(),
    sync_member_names: z.string()
  })
  .transform((val) => {
    const members = val.sync_members.split(',');
    const names = val.sync_member_names.split(',');
    return {
      members,
      names
    };
  });

export const jsonRpcSyncGroupsResponseSchema = z.object({
  result: z.object({
    syncgroups_loop: z.array(syncGroupSchema).optional().default([])
  })
});

/**
 * @useDeclaredType
 */
export type SyncGroup = z.infer<typeof syncGroupSchema>;
