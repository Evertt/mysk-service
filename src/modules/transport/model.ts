/**
 * The transport module's values and fixed figures (SOLOFY Connect's TMS/WMS for AMEX Logistics):
 * trips with their stops, the depot's pallets and locations, and the rates and factors the
 * handbook fixes. The rules that decide are in `planning.ts` (assignments) and `warehouse.ts`
 * (scans); this file only names things.
 */

/**
 * A trip's status. A planned trip without a driver is "not assigned" (`isUnassigned()`).
 * @labels tripStatus
 */
export const tripStatuses = ["planned", "on_the_way", "delayed", "done"] as const;
export type TripStatus = (typeof tripStatuses)[number];

/**
 * Who drives a trip: the own fleet, or a charter carrier.
 * @labels execution
 */
export const executions = ["own", "charter"] as const;
export type Execution = (typeof executions)[number];

/**
 * What a stop is for.
 * @labels stopKind
 */
export const stopKinds = ["load", "unload"] as const;
export type StopKind = (typeof stopKinds)[number];

/**
 * A pallet's way through the depot: announced by the customer, received at a dock, put away at a
 * location, picked for a trip.
 * @labels palletStatus
 */
export const palletStatuses = ["announced", "received", "stored", "picked"] as const;
export type PalletStatus = (typeof palletStatuses)[number];

/**
 * How a pallet is kept.
 * @labels palletCondition
 */
export const palletConditions = ["dry", "chilled", "frozen"] as const;
export type PalletCondition = (typeof palletConditions)[number];

/**
 * What came of a scan.
 * @labels scanOutcome
 */
export const scanOutcomes = ["ok", "refused"] as const;
export type ScanOutcome = (typeof scanOutcomes)[number];

/**
 * The warehouse processes, one tab each.
 * @labels warehouseStep
 */
export const warehouseSteps = ["inbound", "putaway", "picking"] as const;
export type WarehouseStep = (typeof warehouseSteps)[number];

/** The depot's zones, each with its locations (`A-01-01`…). */
export const zones = ["A", "B", "C", "D"] as const;
export type Zone = (typeof zones)[number];

/** The receiving docks. */
export const docks = ["Dock 1", "Dock 2", "Dock 3", "Dock 4"] as const;

/** A trailer's pallet places: no trip may load more (the hard rule, `planning.ts`). */
export const PALLET_PLACES = 33;

/** CO2 per litre of diesel, in grams (GLEC / ISO 14083). */
export const CO2_GRAMS_PER_LITRE = 3240;

/** Storage: cents per pallet per day. */
export const STORAGE_CENTS_PER_PALLET_DAY = 85;

/** The charter carriers and their rate per pallet, in cents. */
export const carriers = [
	{ name: "Van der Meer Transport", centsPerPallet: 3800 },
	{ name: "Flevo Charters", centsPerPallet: 4100 },
] as const;

/** Whether a trip still waits for a driver. */
export const isUnassigned = (trip: { status: TripStatus; driverId: number | null }) =>
	trip.status === "planned" && trip.driverId === null;

/** A trip's estimated CO2 in grams, from its fuel. */
export const co2Grams = (fuelLitres: number) => Math.round(fuelLitres * CO2_GRAMS_PER_LITRE);

/** A trip's margin as a fraction of its revenue (0 without revenue). */
export const margin = (revenueCents: number, costCents: number) =>
	revenueCents > 0 ? (revenueCents - costCents) / revenueCents : 0;

/** The departments the weekly report adds up per. */
export interface DepartmentFigures {
	own: { revenueCents: number; marginCents: number };
	charter: { revenueCents: number; marginCents: number };
	warehouse: { revenueCents: number; marginCents: number };
}

/**
 * Revenue and margin per department: trips by how they're executed, and the warehouse's storage
 * of the pallets in stock over the days given.
 */
export function departmentFigures(
	trips: readonly { execution: Execution; revenueCents: number; costCents: number }[],
	storedPallets: number,
	days: number,
): DepartmentFigures {
	const figures: DepartmentFigures = {
		own: { revenueCents: 0, marginCents: 0 },
		charter: { revenueCents: 0, marginCents: 0 },
		warehouse: { revenueCents: 0, marginCents: 0 },
	};
	for (const trip of trips) {
		figures[trip.execution].revenueCents += trip.revenueCents;
		figures[trip.execution].marginCents += trip.revenueCents - trip.costCents;
	}
	const storage = storedPallets * days * STORAGE_CENTS_PER_PALLET_DAY;
	figures.warehouse = { revenueCents: storage, marginCents: storage };
	return figures;
}
