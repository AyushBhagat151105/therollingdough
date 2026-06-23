import { auth } from "@therollingdough/auth";

async function createOwner() {
  console.log("Creating owner account...");
  
  await auth.api.signUpEmail({
    body: {
      email: "owner@therollingdough.com",
      password: "SecurePassword123!",
      name: "The Rolling Dough Owner",
    },
  });

  process.exit(0);
}

createOwner();
