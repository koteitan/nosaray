import {
  Alert,
  AlertIcon,
  AlertTitle,
  Box,
  Button,
  Center,
  HStack,
  Input,
  Link,
  ListItem,
  Text,
  UnorderedList,
  VStack,
} from "@chakra-ui/react";
import { useAtomValue, useSetAtom } from "jotai";
import { decode } from "nostr-tools/nip19";
import { useMemo, useState } from "react";
import { nip07ExtAtom } from "../states/Nip07Ext";
import { myPubkeyAtom } from "../states/Profiles";
import { useDarkAware } from "../utils/darkmode";

const PUBKEY_INPUT_LS_KEY = "nosaray-pubkey-input";

const toHexPubkey = (input: string): string | undefined => {
  const t = input.trim();
  if (/^[0-9a-fA-F]{64}$/.test(t)) return t.toLowerCase();
  if (t.startsWith("npub1")) {
    try {
      const decoded = decode(t);
      if (decoded.type === "npub") return decoded.data;
    } catch {
      return undefined;
    }
  }
  return undefined;
};

export const LoginPane: React.FC = () => {
  const nip07Ext = useAtomValue(nip07ExtAtom);
  const setMyPubkey = useSetAtom(myPubkeyAtom);
  const linkColor = useDarkAware("blue.500");

  const [pubkeyInput, setPubkeyInput] = useState<string>(() => localStorage.getItem(PUBKEY_INPUT_LS_KEY) ?? "");
  const handlePubkeyInputChange = (v: string) => {
    setPubkeyInput(v);
    localStorage.setItem(PUBKEY_INPUT_LS_KEY, v);
  };
  const parsedPubkey = useMemo(() => toHexPubkey(pubkeyInput), [pubkeyInput]);
  const isInvalid = pubkeyInput.length > 0 && parsedPubkey === undefined;

  const handleClickLogin = async () => {
    setMyPubkey(await window.nostr.getPublicKey());
  };

  const handleClickLoginWithPubkey = () => {
    if (parsedPubkey) setMyPubkey(parsedPubkey);
  };

  if (nip07Ext) {
    return (
      <Center mt={4} height="54px">
        <HStack>
          <Text>NIP-07拡張機能で</Text>
          <Button colorScheme="purple" onClick={handleClickLogin}>
            ログイン
          </Button>
        </HStack>
      </Center>
    );
  }

  return (
    <Center mt={4}>
      <VStack align="stretch" spacing={4} w="max-content">
        <Alert status="warning">
          <AlertIcon />
          <AlertTitle>NIP-07拡張機能が利用できません</AlertTitle>
        </Alert>
        <Text>pubkeyを下記に入れてログインするか、または下記のNIP-07拡張を使って下さい</Text>
        <HStack>
          <Input
            placeholder="npub1... / hex"
            value={pubkeyInput}
            onChange={(e) => handlePubkeyInputChange(e.target.value)}
            isInvalid={isInvalid}
            w="360px"
          />
          <Button colorScheme="purple" onClick={handleClickLoginWithPubkey} isDisabled={!parsedPubkey}>
            ログイン
          </Button>
        </HStack>
        <Box>
          <Text fontWeight="bold" mb={1}>
            NIP-07 拡張:
          </Text>
          <UnorderedList>
            <ListItem>
              Chrome:{" "}
              <Link
                color={linkColor}
                href="https://chromewebstore.google.com/detail/nos2x/kpgefcfmnafjgpblomihpgmejjdanjjp"
                isExternal
              >
                nos2x
              </Link>
            </ListItem>
            <ListItem>
              Firefox:{" "}
              <Link color={linkColor} href="https://addons.mozilla.org/firefox/addon/nos2x-fox/" isExternal>
                nos2x-fox
              </Link>
            </ListItem>
            <ListItem>
              Android: Firefox Android +{" "}
              <Link color={linkColor} href="https://addons.mozilla.org/firefox/addon/nos2x-fox/" isExternal>
                nos2x-fox
              </Link>
            </ListItem>
            <ListItem>
              iOS:{" "}
              <Link color={linkColor} href="https://apps.apple.com/app/nostore/id1666553677" isExternal>
                nostore
              </Link>
            </ListItem>
          </UnorderedList>
        </Box>
      </VStack>
    </Center>
  );
};
