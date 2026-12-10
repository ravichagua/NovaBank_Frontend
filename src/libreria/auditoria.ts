import { auditApi, AuditClientEvent } from './api';

const FLUSH_INTERVAL_MS = 8000;
const MAX_QUEUE = 50;

let queue: AuditClientEvent[] = [];
let timer: ReturnType<typeof setInterval> | null = null;
let enabled = false;

async function flush() {
	if (!enabled || queue.length === 0) return;
	const batch = queue.splice(0, MAX_QUEUE);
	try {
		await auditApi.sendEvents(batch);
	} catch {
		// Los fallos de telemetría no deben afectar la experiencia de la app.
	}
}

export function rastrearEvento(action: string, opts?: { screen?: string; success?: boolean; metadata?: Record<string, unknown> }) {
	if (!enabled) return;
	queue.push({ action, screen: opts?.screen, success: opts?.success, metadata: opts?.metadata });
	if (queue.length >= MAX_QUEUE) void flush();
}

export function iniciarSeguimientoAuditoria() {
	if (enabled) return;
	enabled = true;
	timer = setInterval(() => void flush(), FLUSH_INTERVAL_MS);
}

export function detenerSeguimientoAuditoria() {
	enabled = false;
	if (timer) {
		clearInterval(timer);
		timer = null;
	}
	queue = [];
}
