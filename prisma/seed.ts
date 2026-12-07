import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const handle = (process.env.WL_X_HANDLE || "floika").replace(/^@/, "");
  const tweetId = process.env.WL_TWEET_ID || "";
  const tweetUrl = process.env.WL_TWEET_URL || (tweetId ? `https://x.com/${handle}/status/${tweetId}` : "");
  await prisma.wlSettings.upsert({
    where: { id: "default" },
    create: { id: "default", targetHandle: handle, tweetId, tweetUrl },
    update: {},
  });
  const raids = await prisma.raid.count();
  if (raids === 0) {
    await prisma.raid.createMany({
      data: [
        { id: "raid_sample_like", title: "Sample: like the launch post", tweetId: tweetId || "20", action: "like", points: 25, active: true },
        { id: "raid_sample_follow", title: "Sample: follow the house account", tweetId: "", action: "follow", points: 40, targetHandle: handle, active: true },
      ],
    });
  }
  console.log("Seeded whitelist settings and sample raids if the raid table was empty.");
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
