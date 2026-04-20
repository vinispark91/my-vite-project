//import log from 'loglevel';
import { getLogger } from 'loglevel';
import type { LogLevelNames, LogLevelNumbers } from 'loglevel';

console.log('init logger');

const loggerName = 'app';
const logger = getLogger(loggerName);

const localStorageKey = 'dfoAppenLogEntries';

// Array should be static size after init
const maxEntries = 1000;
const maxEntryLength = 250;
let logHistory: string[] = new Array(maxEntries);

// Used for wrapping the _logHistory array
let logIndex = 0;
let bHasWrappedIndex = false;

const originalFactory = logger.methodFactory;
logger.methodFactory = overrideMethodFactory;

// Enable all log levels (a level must be set for the plugin to record)
logger.enableAll();
logger.rebuild();

// Add stored log entries from localStorage to the logHistory
retrieveSortedLogEntriesFromLocalStorage();

export function trace(...msg: unknown[]) {
	logger.trace(...msg);
}

export function debug(...msg: unknown[]) {
	logger.debug(...msg);
}

export function info(...msg: unknown[]) {
	logger.info(...msg);
}

export function warn(...msg: unknown[]) {
	logger.warn(...msg);
}
// Let's an alias log.warning to log.warn
export function warning(...msg: unknown[]) {
	logger.warn(...msg);
}

export function error(...msg: unknown[]) {
	logger.error(...msg);
}

function overrideMethodFactory(methodName: LogLevelNames, logLevel: LogLevelNumbers, loggerName: string | symbol) {
	const rawMethod = originalFactory(methodName, logLevel, loggerName);

	console.log(`loglevelPersistLogStrings: Initializing with max entries ${maxEntries}`);

	// Function called once pr log message of the current level
	return function(...message: unknown[]) {
		// Trigger standard logging from loglevel
		rawMethod(...message);
		// Our plugins logging
		try {
			// All entries we log will be in strings

			// Define prefix - unfortunately there is no way of including log level
			let logMessageString = `${getLogDateNow()} `;
			for (let i = 0; i < message.length; i++) {
				const argument = message[i];
				if (typeof argument === 'string') {
					logMessageString += argument;
				} else if (typeof argument === 'object') {
					logMessageString += JSON.stringify(argument);
				} else if (typeof argument === 'function') {
					// Ignore functions
				} else {
					// Implicit conversion to string
					logMessageString += argument;
				}

				// Add space to seperate the arguments
				if (i < message.length - 1) {
					logMessageString += ' ';
				}
			}

			logHistory[logIndex] = logMessageString;
			// Increase log index
			getNextLogIndex();
		} catch (ex) {
			console.log('Loglevel plugin failed to add log message');
			console.log(ex);
		}
	};
}

function getLogDateNow() {
	const dateNow = new Date();
	return `${dateNow.getDate()}/${dateNow.getMonth() + 1}/${dateNow.getFullYear()} ${dateNow.getHours()}:${dateNow.getMinutes()}:${dateNow.getSeconds()}`;
}

function getNextLogIndex() {
	logIndex++;
	if (logIndex >= maxEntries) {
		// Wrapping logIndex
		console.log('loglevelPersistLogStrings: Wrapping the log index');
		logIndex = 0;
		bHasWrappedIndex = true;
	}
	return logIndex;
}

export function getSortedLogEntries() {
	if (bHasWrappedIndex === false) {
		return logHistory.slice(0, logIndex);
	}

	let firstEntryIndex = logIndex;
	// Handle special case where _logIndex is the last element
	if (logIndex >= maxEntries) {
		firstEntryIndex = 0;
	}

	// First portion of the entries
	let entries = logHistory.slice(firstEntryIndex, maxEntries);

	// Only if _logIndex is not the last element (special case)
	if (logIndex !== maxEntries) {
		// Add from 0-> _logIndex
		entries = entries.concat(logHistory.slice(0, logIndex));
	}

	return entries;
}

export function storeSortedLogEntriesToLocalStorage() {
	console.log(`loglevelPersistLogStrings: Storing log entries in localStorage with key ${localStorageKey}`);
	// Array must be JSON encoded before stored
	try {
		const sortedEntries = getSortedLogEntries();
		for (let i = 0; i < sortedEntries.length; i++) {
			sortedEntries[i] = sortedEntries[i].slice(0, maxEntryLength);
		}
		localStorage.setItem(localStorageKey, JSON.stringify(sortedEntries));
	} catch (ex) {
		console.log('loglevelPersistLogStrings: Failed to store in localstorage');
		console.log(ex);
	}
}

function setSortedLogEntries(logEntries: string[]) {
	console.log('loglevelPersistLogStrings: Setting log entries');
	logIndex = 0;
	// Ensure sizes of _logHsitory === _maxEntries afterwards
	if (logEntries.length === maxEntries) {
		logHistory = logEntries;
		logIndex = logEntries.length;
	} else if (logEntries.length < maxEntries) {
		const diffLength = maxEntries - logEntries.length;
		const diffArray = new Array(diffLength);
		logHistory = logEntries.concat(diffArray);
		logIndex = logEntries.length;

		console.log(`loglevelPersistLogStrings: 1_logHistory after _setSortedLogEntries has length ${logHistory.length}`);
	} else if (logEntries.length < maxEntries) {
		logHistory = logEntries.slice(0, maxEntries);
		console.log(`loglevelPersistLogStrings: 2_logHistory after _setSortedLogEntries has length ${logHistory.length}`);
		logIndex = 0;
	}
}

function retrieveSortedLogEntriesFromLocalStorage() {
	console.log(`loglevelPersistLogStrings: Retrieving log entries in localStorage with key ${localStorageKey}`);
	const storedEntries = localStorage.getItem(localStorageKey);
	if (storedEntries !== null) {
		try {
			const parsedEntries = JSON.parse(storedEntries);
			if (parsedEntries instanceof Array) {
				setSortedLogEntries(parsedEntries);
			} else {
				console.log('loglevelPersistLogStrings: log entries from localStorage are not instance of array');
			}
		} catch (ex) {
			console.log('loglevelPersistLogStrings: Could not parse log entries from localStorage');
		}
	} else {
		console.log('loglevelPersistLogStrings: Could not receive log entries from localStorage');
	}
}
