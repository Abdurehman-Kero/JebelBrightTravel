import { parseArgs } from 'node:util';
import { StaffAdmin, StaffAdminError } from '../modules/auth/staff-admin.js';

export const USAGE = `Staff accounts

  npm run staff -- create --email <email> --name "<full name>" --role <admin|staff> [--phone +2519...] [--language en|om|am|ar]
      Makes an account with a temporary password, shown once: for the first Super Admin. "admin" is the Super Admin (sees and does everything,
      adds the other people in the Staff Portal, Settings); "staff" is everyone else. Add people from the portal after that:
      they get a link to choose their own password.
  npm run staff -- set-role --email <email> --role <admin|staff>
      Makes a person the Super Admin or ordinary staff (their sessions end). The last active Super Admin cannot be changed.
  npm run staff -- reset-password --email <email>
      A new temporary password; ends the person's sessions and clears a lock-out.
  npm run staff -- deactivate --email <email>      Stops a person signing in, at once (the account and its history stay).
  npm run staff -- activate --email <email>
  npm run staff -- list

On a server (after "npm run build"): node dist/cli/staff.js <command> ...
The database is DATABASE_URL (see .env.example).`;

const handoff = 'Give it to the person over a safe channel (not in a group chat). They must choose their own password when they sign in.';

/**
 * Runs one command and returns the exit code (0 done, 1 refused with a reason, 2 not understood). Output goes through
 * `print`, so the tests can read it. Passwords appear only in the line that shows a new temporary password.
 */
export async function runStaffCli(argv: string[], admin: StaffAdmin, print: (line: string) => void = console.log): Promise<number> {
  const [command, ...rest] = argv;
  if (!command || command === 'help' || command === '--help') {
    print(USAGE);
    return command ? 0 : 2;
  }

  let values: Record<string, string | undefined>;
  try {
    values = parseArgs({
      args: rest,
      options: { email: { type: 'string' }, name: { type: 'string' }, role: { type: 'string' }, phone: { type: 'string' }, language: { type: 'string' } },
      strict: true,
    }).values;
  } catch (error) {
    print(`${(error as Error).message}\n\n${USAGE}`);
    return 2;
  }

  try {
    switch (command) {
      case 'create': {
        if (!values.email || !values.name || !values.role) {
          print('create needs --email, --name and --role (admin or staff)\n');
          print(USAGE);
          return 2;
        }
        const { user, temporaryPassword } = await admin.create({ email: values.email, name: values.name, role: values.role as never, language: (values.language ?? 'en') as never, phone: values.phone });
        print(`Created ${user.name} <${user.email}> (${user.role === 'admin' ? 'Super Admin' : 'staff'}).`);
        print(`Temporary password (shown only now): ${temporaryPassword}`);
        print(handoff);
        return 0;
      }
      case 'set-role': {
        if (!values.email || !values.role) {
          print('set-role needs --email and --role (admin or staff)');
          return 2;
        }
        const { user, changed } = await admin.setRole(values.email, values.role);
        print(changed ? `${user.email} is now ${user.role === 'admin' ? 'the Super Admin' : 'staff'}. Their sessions are ended.` : `${user.email} already has that role.`);
        return 0;
      }
      case 'reset-password': {
        if (!values.email) return needs('--email', print);
        const { user, temporaryPassword } = await admin.resetPassword(values.email);
        print(`New temporary password for ${user.email} (their sessions are ended):`);
        print(`Temporary password (shown only now): ${temporaryPassword}`);
        print(handoff);
        return 0;
      }
      case 'deactivate':
      case 'activate': {
        if (!values.email) return needs('--email', print);
        const { user } = await admin.setActive(values.email, command === 'activate');
        print(`${user.email} is now ${user.active ? 'active' : 'deactivated'}.`);
        return 0;
      }
      case 'list': {
        const people = await admin.list();
        if (people.length === 0) print('No staff yet. Make the first Super Admin account with: npm run staff -- create --email you@example.com --name "Your Name" --role admin');
        for (const person of people) {
          const flags = [person.active ? 'active' : 'DEACTIVATED', person.mustChangePassword ? 'must change password' : null].filter(Boolean).join(', ');
          print(`${person.email.padEnd(34)} ${(person.role === 'admin' ? 'Super Admin' : 'staff').padEnd(12)} ${flags}`);
        }
        return 0;
      }
      default:
        print(`Unknown command "${command}"\n\n${USAGE}`);
        return 2;
    }
  } catch (error) {
    if (error instanceof StaffAdminError) {
      print(`Not done: ${error.message}`);
      return 1;
    }
    throw error;
  }
}

function needs(option: string, print: (line: string) => void): number {
  print(`This command needs ${option}\n`);
  print(USAGE);
  return 2;
}
