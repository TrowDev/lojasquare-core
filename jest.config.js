module.exports = {
    preset: 'ts-jest',
    testEnvironment: 'node',
    roots: ['<rootDir>/src'],
    testMatch: ['**/*.spec.ts'],
    collectCoverageFrom: [
        'src/lib/**/*.ts',
        '!src/lib/**/*.spec.ts',
        '!src/lib/**/index.ts',
        '!src/lib/models/**',
        '!src/lib/adapters/**',
    ],
    coverageThreshold: {
        global: {
            branches: 85,
            functions: 90,
            lines: 90,
            statements: 90,
        },
    },
    setupFilesAfterEnv: ['<rootDir>/src/test-setup.ts'],
    moduleNameMapper: {
        '^@lojasquare/core$': '<rootDir>/src/index.ts',
        '^@lojasquare/core/(.*)$': '<rootDir>/src/$1',
    },
    globals: {
        'ts-jest': {
            isolatedModules: true,
            diagnostics: false,
        },
    },
};
