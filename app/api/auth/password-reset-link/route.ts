import validateEmail from '@/lib/helpers/validateEmail';
import validatePassword from '@/lib/helpers/validatePassword';
import { prisma } from '@/lib/prisma';
import bcrypt from 'bcryptjs';
import randomGenerator from '@/lib/helpers/randomGenerator';
import validateInput from '@/lib/helpers/validateInput';
import xMail from '@/lib/email/xMail';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { NextResponse } from 'next/server';

//PROCESS REGISTRATION FORM REQUEST
export async function POST(request: Request) {
  // Read form data off req body
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { responsex: { message: 'Invalid request.', status: 'INVALID_RESET' } },
      { status: 400 },
    );
  }

  //GET FORM DATA
  const { password, confirmPassword, pidUser, resetCode } = body;
  // Missing token properties must never become omitted Prisma filters.
  if (
    typeof pidUser !== 'string' ||
    !pidUser ||
    pidUser.length > 191 ||
    typeof resetCode !== 'string' ||
    !resetCode ||
    resetCode.length > 256 ||
    typeof password !== 'string' ||
    password.length < 8 ||
    password.length > 128
  ) {
    return NextResponse.json(
      {
        responsex: {
          message:
            'Enter a valid secure link and a password between 8 and 128 characters.',
          status: 'INVALID_RESET',
        },
      },
      { status: 400 },
    );
  }

  // Validate same password
  if (password != confirmPassword) {
    /////////////// RETURN RESPONSE ///////////////
    const responsex = {
      message: 'Passwords must be the same',
      status: 'PASSWORD_NOT_SAME',
    };
    return NextResponse.json(
      { responsex, successx: true, userx: null },
      { status: 401 },
    );
  }

  // Validate password complexity
  // if (!validatePassword(password)) {
  //   let msg =
  //     'Password must have a minimum of eight characters, at least one uppercase letter, one lowercase letter, one number and one special character';
  //   /////////////// RETURN RESPONSE ///////////////
  //   const responsex = {
  //     message: msg,
  //     status: 'PASSWORD_NOT_COMPLEX',
  //   };
  //   return NextResponse.json(
  //     { responsex, successx: true, userx: null },
  //     { status: 401 },
  //   );
  // }

  //CHECK IF USER PID AND CID EXISTS
  const user = await prisma.users.findUnique({
    where: {
      pidUser: pidUser,
      cidStatus: resetCode,
    },
  });
  const trainingSetup = user?.loginKey === 'training_account_setup';
  const shippingSetup = String(user?.loginKey || '').startsWith(
    'shipping_only:',
  );
  const secureSetup = trainingSetup || shippingSetup;
  if (
    secureSetup &&
    (typeof password !== 'string' ||
      password.length < 8 ||
      password.length > 128 ||
      user?.userStatus !== 'AL1')
  ) {
    return NextResponse.json(
      {
        responsex: {
          message:
            'Use a password between 8 and 128 characters, or request a fresh setup link.',
          status: 'INVALID_RESET',
        },
      },
      { status: 400 },
    );
  }

  if (!user) {
    /////////////// RETURN RESPONSE ///////////////
    const responsex = {
      message:
        'This Password Reset Link is invalid, please request for another link.',
      status: 'INVALID_RESET',
    };
    return NextResponse.json(
      { responsex, successx: true, userx: null },
      { status: 401 },
    );
  }

  if (
    (shippingSetup ||
      String(user.loginKey || '') === 'password_reset' ||
      String(user.loginKey || '') === 'report_account_setup' ||
      String(user.loginKey || '').startsWith('supplier_intelligence_report:') ||
      String(user.loginKey || '').startsWith(
        'supplier_intelligence_subscription:',
      )) &&
    (!user.loginStamp ||
      !Number.isFinite(new Date(user.loginStamp).getTime()) ||
      new Date(user.loginStamp).getTime() <= Date.now())
  ) {
    const responsex = {
      message:
        'This secure link has expired. Please use Forgot password to request a new one.',
      status: 'INVALID_RESET',
    };
    return NextResponse.json(
      { responsex, successx: true, userx: null },
      { status: 401 },
    );
  }

  // Hash the password & session
  const passwordHash = bcrypt.hashSync(password, 8);
  // Get user email
  const userEmail = user.userEmail;

  //UPDATE RESET CODE
  if (user) {
    console.log('User exists.');
    // Match the setup purpose as well as the token. Training setup has no time
    // limit, including previously issued links; consuming it clears the token.
    const updatex = await prisma.users.updateMany({
      where: {
        pidUser: pidUser,
        cidStatus: resetCode,
        ...(secureSetup
          ? {
              loginKey: user.loginKey,
              userStatus: 'AL1',
              ...(trainingSetup
                ? {}
                : { loginStamp: { gt: new Date().toISOString() } }),
            }
          : {}),
      },
      data: {
        userPassword: passwordHash,
        loginStatus: 'RESET',
        userCid: 'VERIFIED',
        cidStatus: null,
        loginKey: null,
        loginStamp: null,
      },
    });

    if (updatex.count === 1) {
      ////////////////////// SEND REGISTRATION EMAIL BLOCK STARTS //////////////////////
      //import { xMail } from '@/lib/email/xMail';
      const xEmail = userEmail as string;
      const xTitle = secureSetup
        ? 'Your Sure Imports account is ready'
        : `Password Reset Successful!`;
      const xBodyTitle = xTitle;
      const xBody1 = secureSetup
        ? 'Your password is set. You can now sign in to your Sure Imports account.'
        : `Your password has been successfully reset.`;
      const xBody2 = `You can now login with the new password.`;
      const xButtonTitle = `Login`;
      const xButtonLink = process.env.ROOT_URL + `/auth/login`;
      if (!trainingSetup)
        await xMail({
          xEmail,
          xTitle,
          xBodyTitle,
          xBody1,
          xBody2,
          xButtonTitle,
          xButtonLink,
        });
      ////////////////////// SEND REGISTRATION EMAIL BLOCK STOPS  //////////////////////

      /////////////// RETURN RESPONSE ///////////////
      const responsex = {
        message: secureSetup
          ? 'Your account is ready. You can now sign in.'
          : 'Password has been successfully reset!',
        status: 'PASSWORD_RESET_SUCCESSFUL',
      };
      return NextResponse.json(
        { responsex, successx: true, userx: null },
        { status: 200 },
      );
    }
    return NextResponse.json(
      {
        responsex: {
          message:
            'This secure link has already been used. Please request a fresh link.',
          status: 'INVALID_RESET',
        },
      },
      { status: 400 },
    );
  }

  //END
}
