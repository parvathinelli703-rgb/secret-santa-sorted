export interface NotificationEvent {
  groupId: string;
  participantId: string;
  reason: 'DROPOUT_SPLICE' | 'DROPOUT_REPAIR';
  message: string;
  createdAt: string;
}

/**
 * Notification hook for affected participants.
 * Privacy note: Participants join with no account/email, so notifications are
 * persisted directly on their private token-gated record (shown only when they
 * open their personal link) and emitted as structured logs for optional SES/SNS
 * fan-out without ever exposing assignment pairs or affected IDs to the organiser.
 */
export function emitAffectedNotifications(events: NotificationEvent[]): void {
  for (const evt of events) {
    console.info(
      JSON.stringify({
        event: 'PARTICIPANT_NOTIFICATION',
        groupId: evt.groupId,
        reason: evt.reason,
        createdAt: evt.createdAt,
        // Intentionally omit participantId / receiverId to keep CloudWatch logs privacy-safe
      })
    );
  }
}
