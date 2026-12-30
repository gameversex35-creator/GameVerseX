import readline from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';
import {
  connectWebsiteDatabase,
  disconnectWebsiteDatabase,
} from '../config/database.js';
import { UserModel } from '../models/index.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function parseArgs(argv: string[]) {
  let email = process.env.ADMIN_BOOTSTRAP_EMAIL ?? '';
  let hasConfirmFlag = false;

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--confirm') {
      hasConfirmFlag = true;
    } else if (arg === '--email' && argv[i + 1]) {
      email = argv[i + 1];
      i += 1;
    } else if (!arg.startsWith('--') && !email) {
      email = arg;
    }
  }

  return {
    email: email.trim().toLowerCase(),
    hasConfirmFlag,
  };
}

async function run() {
  const { email, hasConfirmFlag } = parseArgs(process.argv.slice(2));

  if (!email || !EMAIL_REGEX.test(email)) {
    console.error(
      'Usage: pnpm --dir server admin:promote -- --email <existing-user-email> [--confirm]'
    );
    console.error(
      'Or set ADMIN_BOOTSTRAP_EMAIL in environment before running the script.'
    );
    process.exit(1);
  }

  await connectWebsiteDatabase();

  try {
    const user = await UserModel.findOne({ email })
      .select('_id username displayName email role')
      .lean();

    if (!user) {
      console.error(
        `No existing account found for "${email}". Refusing to create a new user automatically.`
      );
      process.exitCode = 1;
      return;
    }

    if (user.role === 'admin') {
      console.log(
        `Account @${user.username} (${user.email}) is already an administrator.`
      );
      return;
    }

    if (!hasConfirmFlag) {
      const rl = readline.createInterface({ input, output });
      try {
        const answer = await rl.question(
          `Confirm promoting @${user.username} (${user.email}) from "${user.role}" to "admin"? Type PROMOTE to proceed: `
        );
        if (answer.trim() !== 'PROMOTE') {
          console.log('Promotion cancelled. No changes were made.');
          return;
        }
      } finally {
        rl.close();
      }
    }

    await UserModel.updateOne(
      { _id: user._id },
      { $set: { role: 'admin' } }
    );

    console.log(
      `Successfully promoted @${user.username} (${user.email}) to role "admin".`
    );
  } finally {
    await disconnectWebsiteDatabase();
  }
}

run().catch((err) => {
  console.error(
    'Admin bootstrap failed:',
    err instanceof Error ? err.message : String(err)
  );
  process.exit(1);
});
