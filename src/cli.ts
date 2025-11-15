#!/usr/bin/env node

import * as readline from 'readline'
import yargs from 'yargs'
import { hideBin } from 'yargs/helpers'
import { JsonRpcClient } from './client'
import { VMResponse } from './types'
import { attach, NeovimClient } from 'neovim'

const objectGroup = "my-group"

const argv = yargs(hideBin(process.argv)).option('url', {
  alias: 'u',
  type: 'string',
  description: 'Websocket URL of the JSON-RPC server',
  demandOption: true,
}).help().argv as { url: string }

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
  terminal: false,
})

const client = new JsonRpcClient({ url: argv.url })

let nvim: NeovimClient

async function main() {
  nvim = attach({ socket: '/tmp/nvim.flutter' })

  let mainIsolateId: string | undefined
  try {
    await client.connect()
    console.log(`Connected to ${argv.url}`)
  } catch (err) {
    console.error(`Failed to connect:`, err)
    process.exit(1)
  }

  try {
    const result = await client.request('streamListen', { streamId: "Debug" });
    console.log(`Response: `, result);
  } catch (err) {
    console.error(`Failed to get mainIsolate ID:`, err);
    process.exit(1);
  }

  client.on("streamNotify", async (notification) => {
    if (notification.event.kind !== 'Inspect') return;
    const response = await client.request('ext.flutter.inspector.getSelectedSummaryWidget', {
      isolateId: mainIsolateId,
      previousSelectionId: null,
      objectGroup: objectGroup,
    });
    if (!response.result.creationLocation) {
      console.error(`Error: File info missing in object. `, response);
      return;
    }
    console.log(`Response: `, response.result.creationLocation);
    let file: string = response.result.creationLocation.file
    file = file.substring(7)
    const line: number = response.result.creationLocation.line
    const column: number = response.result.creationLocation.line
    nvim.command(`edit ${file} | call cursor(${line}, ${column})`)
  })

  try {
    const vmResp: VMResponse = await client.request('getVM');
    mainIsolateId = vmResp.isolates.at(0)?.id;
    console.error(`MainIsolateId: `, mainIsolateId)
  } catch (err) {
    console.error(`Failed to get mainIsolate ID:`, err);
    process.exit(1);
  }

  rl.on('line', async (line) => {
    const cmd: string = line
    let result
    switch (cmd) {
      case 'flutter.enableWidgetSelection':
        result = await client.request('ext.flutter.inspector.show', {
          isolateId: mainIsolateId,
          enabled: true,
        });
        console.error(`Response: `, result)
        break;
      case 'flutter.disableWidgetSelection':
        result = await client.request('ext.flutter.inspector.show', {
          isolateId: mainIsolateId,
          enabled: false,
        });
        console.error(`Response: `, result)
        break;
      case 'flutter.getSelectedWidgetSummary':
        result = await client.request('ext.flutter.inspector.getSelectedSummaryWidget', {
          isolateId: mainIsolateId,
          previousSelectionId: null,
          objectGroup: objectGroup,
        });
        console.error(`Response: `, result)
        break;
      default:
        break;
    }
  })

  rl.on('close', () => {
    client.disconnect()
    process.exit(0);
  })
}

main();
