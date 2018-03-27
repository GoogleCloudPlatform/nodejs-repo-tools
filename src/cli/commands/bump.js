/**
 * Copyright 2018, Google, Inc.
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

'use strict';

require('colors');
const buildPack = require('../../build_packs').getBuildPack();
const utils = require('../../utils');

const CLI_CMD = 'bump';
const COMMAND = `tools ${CLI_CMD} [major|minor|patch]`;
const DESCRIPTION = `Bumps semver major, minor, or patch version in both the main package and dependent packages (e.g. samples)`;
const USAGE = `Usage:
  ${COMMAND.bold}
Description:
  ${DESCRIPTION}
Positional arguments:
  ${'major|minor|patch'.bold}
    The semver version to increase.`;

exports.command = `${CLI_CMD}`;
exports.description = DESCRIPTION;
exports.builder = yargs => {
  yargs.usage(USAGE);
};
exports.handler = opts => {
  try {
    buildPack.bump(opts);
  } catch (err) {
    utils.logger.error(CLI_CMD, err.toString());
    // eslint-disable-next-line no-process-exit
    process.exit(code || 1);
  }
};
