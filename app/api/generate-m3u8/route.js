import { NextResponse } from "next/server";
import puppeteer from "puppeteer-core";
import chromium from "@sparticuz/chromium";
import fs from "fs";
import path from "path";

export async function POST() {
  const jsonFilePath = path.join(process.cwd(), "channels.json");
  const m3u8FilePath = "/tmp/streams.m3u8";

  async function findPortNumber(url) {
    const browser = await puppeteer.launch({
      args: chromium.args,
      executablePath: await chromium.executablePath(),
      headless: chromium.headless,
    });

    const page = await browser.newPage();
    let portNumber = null;

    page.on("response", async (response) => {
      const responseUrl = response.url();
      if (responseUrl.includes(".m3u8") || responseUrl.includes(".ts")) {
        const port = new URL(responseUrl).port;
        if (port) {
          portNumber = port;
          console.log(`Found port: ${port}`);
        }
      }
    });

    try {
      await page.goto(url, { waitUntil: "networkidle2", timeout: 10000 });
      await new Promise((resolve) => setTimeout(resolve, 5000));
    } catch (error) {
      console.error("Puppeteer navigation error:", error);
    }
    await browser.close();
    return portNumber;
  }

  try {
    const channels = JSON.parse(fs.readFileSync(jsonFilePath, "utf-8"));

    const port = await findPortNumber(
      "https://adult-tv-channels.com/dorcel-tv-online/"
    );
    const updatedChannels = channels.map((channel) => {
      try {
        const url = new URL(channel.url);
        if (port && url.hostname === "ortepe.xyz") {
          url.port = port;
        }
        return { ...channel, url: url.toString() };
      } catch {
        return channel;
      }
    });

    const m3u8Content = [
      "#EXTM3U",
      ...updatedChannels.map((channel) => {
        return `#EXTINF:-1 tvg-id="${channel["Tvg-id"]}" tvg-logo="${channel["tvg-logo"]}" group-title="${channel["group-title"]}",${channel["channel-name"]}\n${channel.url}`;
      }),
    ].join("\n");

    fs.writeFileSync(m3u8FilePath, m3u8Content);
    return NextResponse.json(
      { message: "Playlist generated successfully" },
      { status: 200 }
    );
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Failed to generate playlist" },
      { status: 500 }
    );
  }
}
