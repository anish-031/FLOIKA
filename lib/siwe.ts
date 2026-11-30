import { createSiweMessage, generateSiweNonce, parseSiweMessage, validateSiweMessage } from "viem/siwe";
import { getAddress, isAddress, verifyMessage, type Hex } from "viem";
import { ROBINHOOD_CHAIN_ID } from "@/lib/chain";

const STATEMENT = "Link this wallet to your FLOIKA account. This signature does not send a transaction or approve a spend.";

export function buildLinkMessage(args: { address: string; domain: string; uri: string }) {
  if (!isAddress(args.address)) throw new Error("That is not an Ethereum address.");
  const address = getAddress(args.address);
  const nonce = generateSiweNonce();
  const message = createSiweMessage({
    address,
    chainId: ROBINHOOD_CHAIN_ID,
    domain: args.domain,
    nonce,
    uri: args.uri,
    version: "1",
    statement: STATEMENT,
    issuedAt: new Date(),
    expirationTime: new Date(Date.now() + 10 * 60 * 1000),
  });
  return { address, nonce, message };
}

export async function verifyLinkMessage(args: {
  message: string;
  signature: string;
  domain: string;
  nonce: string;
  expectedAddress: string;
}) {
  if (!args.signature.startsWith("0x")) return { ok: false as const, error: "The signature was not a hex string." };
  const parsed = parseSiweMessage(args.message);
  if (!parsed.address || !isAddress(parsed.address)) return { ok: false as const, error: "The signed message has no address." };
  const address = getAddress(parsed.address);
  if (address.toLowerCase() !== getAddress(args.expectedAddress).toLowerCase()) {
    return { ok: false as const, error: "The signed address does not match the one that was requested." };
  }
  if (parsed.chainId !== ROBINHOOD_CHAIN_ID) {
    return { ok: false as const, error: "The signature must name Robinhood Chain (chain id 4663)." };
  }
  if (parsed.statement !== STATEMENT) {
    return { ok: false as const, error: "The signed statement was changed." };
  }
  const fieldsOk = validateSiweMessage({
    message: parsed,
    address,
    domain: args.domain,
    nonce: args.nonce,
  });
  if (!fieldsOk) return { ok: false as const, error: "The signed message is expired, or the nonce does not match." };
  const valid = await verifyMessage({
    address,
    message: args.message,
    signature: args.signature as Hex,
  });
  if (!valid) return { ok: false as const, error: "The signature does not match this address." };
  return { ok: true as const, address };
}
