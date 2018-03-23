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

const extend = require('extend');
const fs = require('fs-extra');
const semver = require('semver');
const path = require('path');

const buildPack = require('../../build_packs').getBuildPack();
const utils = require('../../utils');

const CLI_CMD = 'bump';
const COMMAND = `tools ${CLI_CMD} [major|minor|patch]`;
const DESCRIPTION = `Bumps semver major, minor, or patch version in both the main package and samples.`;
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
  if (opts.dryRun) {
    utils.logger.log(CLI_CMD, 'Beginning dry run.'.cyan);
  }

  buildPack.expandConfig(opts);

  let semverVersion = opts['_'][1];
  if (semverVersion === undefined) {
    utils.logger.error(CLI_CMD, 'Parameter is required: major|minor|patch');
    // eslint-disable-next-line no-process-exit
    process.exit(1);
  }
  if (!['major', 'minor', 'patch'].includes(semverVersion)) {
    utils.logger.error(
      CLI_CMD,
      `Bad parameter ${semverVersion}, must be one of: major|minor|patch`
    );
    // eslint-disable-next-line no-process-exit
    process.exit(1);
  }

  let oldVersion = buildPack.config.pkgjson.version;
  let name = buildPack.config.pkgjson.name;
  let newVersion = semver.inc(oldVersion, semverVersion);

  utils.logger.log(
    CLI_CMD,
    `Version will be bumped from ${oldVersion.yellow} to ${newVersion.yellow}.`
  );

  let samplesPackageJson;
  let samplesPackageJsonPath = path.join(
    opts.localPath,
    'samples',
    'package.json'
  );
  if (fs.existsSync(samplesPackageJsonPath)) {
    try {
      samplesPackageJson = JSON.parse(fs.readFileSync(samplesPackageJsonPath));
    } catch (err) {
      utils.logger.error(
        CLI_CMD,
        `Cannot parse samples package.json located at ${samplesPackageJsonPath}: ${err.toString()}`
      );
      // eslint-disable-next-line no-process-exit
      process.exit(1);
    }
  }

  utils.logger.log(
    CLI_CMD,
    `Version in ${'package.json'.yellow} will be set to ${newVersion.yellow}.`
  );
  if (samplesPackageJson !== undefined) {
    let dependency = `'${name}': '${newVersion}'`;
    utils.logger.log(
      CLI_CMD,
      `${'samples/package.json'.yellow} will depend on ${dependency.yellow}.`
    );
  }

  if (opts.dryRun) {
    utils.logger.log(CLI_CMD, 'Dry run complete.'.cyan);
    return;
  }

  let newPackageJson = extend(true, {}, buildPack.config.pkgjson);
  newPackageJson['version'] = newVersion;
  let packageJsonPath = path.join(opts.localPath, 'package.json');

  try {
    fs.writeFileSync(
      packageJsonPath,
      JSON.stringify(newPackageJson, null, '  ') + '\n'
    );
  } catch (err) {
    utils.logger.error(
      CLI_CMD,
      `Cannot write ${packageJsonPath}: ${err.toString()}`
    );
    // eslint-disable-next-line no-process-exit
    process.exit(1);
  }

  if (samplesPackageJson !== undefined) {
    if (samplesPackageJson['dependencies'] === undefined) {
      samplesPackageJson['dependencies'] = {};
    }
    samplesPackageJson['dependencies'][name] = newVersion;
    try {
      fs.writeFileSync(
        samplesPackageJsonPath,
        JSON.stringify(samplesPackageJson, null, '  ') + '\n'
      );
    } catch (err) {
      utils.logger.error(
        CLI_CMD,
        `Cannot write ${samplesPackageJsonPath}: ${err.toString()}`
      );
      // eslint-disable-next-line no-process-exit
      process.exit(1);
    }
  }

  utils.logger.log(
    CLI_CMD,
    `Files updated. Please run
  ${'rm -f package-lock.json && npm install && npm link'.yellow}
and commit ${'package-lock.json'.yellow}.`
  );
  if (samplesPackageJson !== undefined) {
    utils.logger.log(
      CLI_CMD,
      `For samples, please run
  ${
    'cd samples && rm -f package-lock.json && npm link ../ && npm install && cd ..'
      .yellow
  }
and commit ${'samples/package-lock.json'.yellow}.`
    );
  }
};
