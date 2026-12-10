/**
 * The Salvo Connect demo's one-click sign-in (`demo.remote.ts`: the login page's buttons and the user
 * menus' "View as"): which demo user each role signs in as, and whether an account is that user.
 * The client sends only a role's name; the account is fixed here, never taken from the request.
 */
import { isManager, type ShellName, shellOf, shells } from "#lib/auth/index.ts";
import { isOneOf } from "#lib/one-of.ts";
import { demoOrganizations } from "#lib/server/db/demo.ts";

import { type DemoRole, demoRoles } from "./demo-roles.ts";

interface DemoAccount {
	/** The demo user's email (`demoUsers` in `#lib/server/db/demo.ts`). */
	email: string;
	/** Whether the account's roles in SHLTR are the ones this button is for. */
	hasRole(roles: readonly string[]): boolean;
	/** Where the role starts: its shell's home (the office dashboard, either portal). */
	home: string;
	/** The organization the account is in, and its session works in. */
	organizationId: string;
}

/** The organizations of the demo accounts: where "View as" shows. */
export const demoOrganizationIds = new Set([
	demoOrganizations.salvo.id,
	demoOrganizations.shltr.id,
	"org-amex",
]);

/** The demo user `email`, whose roles put them in `shell` (and pass `also`), starting at its home. */
const inShell = (
	organizationId: string,
	email: string,
	shell: ShellName,
	also: (roles: readonly string[]) => boolean = () => true,
): DemoAccount => ({
	organizationId,
	email,
	hasRole: (roles) => shellOf(roles).name === shell && also(roles),
	home: shells[shell].home,
});

const salvo = demoOrganizations.salvo.id;
const notManaging = (roles: readonly string[]) => roles.includes("member") && !isManager(roles);

const demoAccounts: Record<DemoRole, DemoAccount> = {
	// Lotte Janssen, Salvo Connect's planner: in the office, managing nothing.
	planner: inShell(salvo, "planner@salvo.example", "office", notManaging),
	// Martijn Vos, Salvo's service engineer.
	engineer: inShell(salvo, "engineer@salvo.example", "engineer"),
	// Esther Kramer, Distributiecentrum Lelystad's facilities contact.
	customer: inShell(salvo, "facilitair@dclelystad.example", "customer"),
	// SHLTR's owner, for the energy module's control (a manager's): only on the demo's own worker,
	// whose data is the demo's.
	energy: inShell(demoOrganizations.shltr.id, "owner@shltr.example", "office"),
	// AMEX Logistics' planner, for the transport and warehouse module.
	transport: inShell("org-amex", "planner@amex.example", "office", notManaging),
};

/** The account a demo button signs in as, or `undefined` for anything that isn't a demo role. */
export const demoAccount = (role: unknown): DemoAccount | undefined =>
	isOneOf(demoRoles, role) ? demoAccounts[role] : undefined;

/** The demo role whose account has `email`, or `undefined` for anyone else. */
export const demoRoleOf = (email: string): DemoRole | undefined =>
	demoRoles.find((role) => demoAccounts[role].email === email);
