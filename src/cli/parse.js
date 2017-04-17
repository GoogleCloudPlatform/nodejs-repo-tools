/**
 * Copyright 2017, Google, Inc.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *    http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

require('colors');

const execSync = require('child_process').execSync;
const fs = require('fs-extra');
const path = require('path');

function fillInMissing (samples) {
  samples.samples || (samples.samples = []);
}

function gatherHelpText (filename, samples) {
  var dir = path.parse(filename).dir;
  samples.samples.forEach((sample) => {
    if (typeof sample.usage === 'string') {
      sample.usage = {
        cmd: sample.usage,
        text: sample.usage
      };
    }
    if (!sample.help && sample.usage && typeof sample.usage.cmd === 'string') {
      sample.help = execSync(sample.usage.cmd, {
        cwd: dir
      });
    }
  });
}

module.exports = (filename, cb) => {
  fs.stat(filename, (err) => {
    if (err) {
      cb(new Error(filename + ' does not exist!'));
      return;
    }

    fs.readJson(filename, (err, samples) => {
      if (err) {
        cb(err);
        return;
      }

      fillInMissing(samples);
      gatherHelpText(filename, samples);

      cb(null, samples);
    });
  });
};
