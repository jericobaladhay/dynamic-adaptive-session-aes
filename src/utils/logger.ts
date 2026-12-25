type DebugConfig = {
    debug?: boolean,
    error?: boolean,
    warn?: boolean,
    info?: boolean,
};

export class Logger {
    private enabled: DebugConfig = {
        debug: true,
        error: true,
        warn: true,
        info: true,
    };

    constructor(config: DebugConfig = {
        debug: true,
        error: true,
        warn: true,
        info: true,
    }) {
        this.enabled = config;
    }

    private coloreArgs(args: any[], logType: string = 'info') {
        const coloredArgs: any[] = [];
        const colors: Record<string, string> = {
          info: '32m',
          error: '31m',
          warn: '33m',
          debug: '35m',
        };
        const color = colors[logType];
        coloredArgs.push(`\x1b[${color}`);
        coloredArgs.push(`${logType}: `);
        args.map((arg) => {
            if (typeof arg === 'object') {
                coloredArgs.push(JSON.stringify(arg));
            } else {
                coloredArgs.push(arg);
            }
        });
        coloredArgs.push('\x1b[0m');
        return coloredArgs;
    }

    debug(...args: any[]) {
        if (this.enabled.debug) {
            const coloredArgs = this.coloreArgs(args, 'debug');
            console.log(...coloredArgs);
        }
    }

    error(...args: any[]) {
        if (this.enabled.error) {
            const coloredArgs = this.coloreArgs(args, 'error');
            console.log(...coloredArgs);
        }
    }

    warn(...args: any[]) {
        if (this.enabled.warn) {
            const coloredArgs = this.coloreArgs(args, 'warn');
            console.log(...coloredArgs);
        }
    }

    info(...args: any[]) {
        if (this.enabled.info) {
            const coloredArgs = this.coloreArgs(args, 'info');
            console.log(...coloredArgs);
        }
    }
}