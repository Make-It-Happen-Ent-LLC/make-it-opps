import assert from 'node:assert/strict';
import test from 'node:test';
import { shiftWindow } from '../lib/flagship-metrics.ts';

test('CLS scoring picks the worst session window and excludes recent input',()=>{
 assert.ok(Math.abs(shiftWindow([
   {startTime:0,value:.04,hadRecentInput:false},
   {startTime:100,value:1,hadRecentInput:true},
   {startTime:650,value:.06,hadRecentInput:false},
   {startTime:1800,value:.02,hadRecentInput:false},
 ])-.1)<1e-8);
 assert.equal(shiftWindow([]),0);
});
