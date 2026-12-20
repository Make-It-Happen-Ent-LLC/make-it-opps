import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import {test} from 'node:test';
test('Eve uses documented UI SDK dialog parts, not its old keyboard handler',()=>{
 const src=readFileSync('app/components/eve/EveLauncherImpl.tsx','utf8');
 assert.match(src, /from "@ui-sdk\/react\/dialog"/);
 for(const part of ['DialogTrigger','DialogContent','DialogTitle','DialogDescription','DialogClose']) assert.match(src,new RegExp('<'+part+'\\b'));
 assert.doesNotMatch(src,/addEventListener\("keydown"|\bConnected\b|window\.agent/);
 assert.match(src, /<EveChatPanel channel=\{channel\}/);
 assert.match(src,/\/booking/);
});
