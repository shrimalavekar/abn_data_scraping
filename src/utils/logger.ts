export class Logger {
  static info(message: string): void {
    console.log(`ℹ️  ${message}`);
  }

  static success(message: string): void {
    console.log(`✅ ${message}`);
  }

  static warning(message: string): void {
    console.log(`⚠️  ${message}`);
  }

  static error(message: string, error?: any): void {
    console.error(`❌ ${message}`);
    if (error) {
      console.error(error);
    }
  }

  static progress(current: number, total: number, label: string = 'Progress'): void {
    const percentage = Math.round((current / total) * 100);
    console.log(`📊 ${label}: ${current}/${total} (${percentage}%)`);
  }
}
