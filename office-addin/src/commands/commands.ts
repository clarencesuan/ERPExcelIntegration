import { connectWithSso } from "../auth/sso";

async function withNotification(action: () => Promise<void>, event: Office.AddinCommands.Event): Promise<void> {
  try {
    await action();
  } catch (error) {
    console.error(error);
  } finally {
    event.completed();
  }
}

export async function connectCommand(event: Office.AddinCommands.Event): Promise<void> {
  await withNotification(async () => {
    await connectWithSso();
  }, event);
}

export async function refreshMetadataCommand(event: Office.AddinCommands.Event): Promise<void> {
  await withNotification(async () => {
    Office.context.document.settings.set("neureo.forceMetadataRefresh", true);
    Office.context.document.settings.saveAsync();
  }, event);
}

export async function validateCommand(event: Office.AddinCommands.Event): Promise<void> {
  await withNotification(async () => {
    Office.context.document.settings.set("neureo.requestValidation", true);
    Office.context.document.settings.saveAsync();
  }, event);
}

export async function submitCommand(event: Office.AddinCommands.Event): Promise<void> {
  await withNotification(async () => {
    Office.context.document.settings.set("neureo.requestSubmit", true);
    Office.context.document.settings.saveAsync();
  }, event);
}

Office.actions.associate("connectCommand", connectCommand);
Office.actions.associate("refreshMetadataCommand", refreshMetadataCommand);
Office.actions.associate("validateCommand", validateCommand);
Office.actions.associate("submitCommand", submitCommand);
