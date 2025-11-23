// Quick script to check if .env file exists and is readable
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const envPath = path.join(__dirname, '.env');

console.log('=== .env File Checker ===');
console.log('Expected location:', envPath);
console.log('Current directory:', __dirname);
console.log('File exists?', fs.existsSync(envPath));
console.log('');

if (fs.existsSync(envPath)) {
  const content = fs.readFileSync(envPath, 'utf8');
  console.log('✅ File found!');
  console.log('\n--- File Content (first 500 chars) ---');
  console.log(content.substring(0, 500));
  console.log('--- End of content preview ---\n');
  
  const lines = content.split('\n');
  console.log('Total lines:', lines.length);
  console.log('Non-empty lines (excluding comments):', lines.filter(line => {
    const trimmed = line.trim();
    return trimmed && !trimmed.startsWith('#');
  }).length);
  
  // Check for URL
  const urlLines = lines.filter(line => line.includes('VITE_SUPABASE_URL'));
  console.log('\nLines with VITE_SUPABASE_URL:', urlLines.length);
  if (urlLines.length > 0) {
    urlLines.forEach((line, idx) => {
      console.log(`  Line ${idx + 1}:`, line.trim());
      const match = line.match(/VITE_SUPABASE_URL\s*=\s*(.+)/);
      if (match) {
        const value = match[1].trim().replace(/^["']|["']$/g, ''); // Remove quotes
        console.log(`    Value: ${value.substring(0, 60)}...`);
        console.log(`    Length: ${value.length}`);
        console.log(`    Has placeholder? ${value.includes('your-project') || value.includes('xxxxx') || value === ''}`);
      } else {
        console.log('    ⚠️  Could not parse value!');
      }
    });
  } else {
    console.log('  ❌ No VITE_SUPABASE_URL found!');
  }
  
  // Check for KEY
  const keyLines = lines.filter(line => line.includes('VITE_SUPABASE_ANON_KEY'));
  console.log('\nLines with VITE_SUPABASE_ANON_KEY:', keyLines.length);
  if (keyLines.length > 0) {
    keyLines.forEach((line, idx) => {
      console.log(`  Line ${idx + 1}:`, line.substring(0, 80) + '...');
      const match = line.match(/VITE_SUPABASE_ANON_KEY\s*=\s*(.+)/);
      if (match) {
        const value = match[1].trim().replace(/^["']|["']$/g, ''); // Remove quotes
        console.log(`    Value length: ${value.length}`);
        console.log(`    Starts with: ${value.substring(0, 20)}...`);
        console.log(`    Has placeholder? ${value.includes('your-anon-key') || value.includes('xxxxx') || value === ''}`);
      } else {
        console.log('    ⚠️  Could not parse value!');
      }
    });
  } else {
    console.log('  ❌ No VITE_SUPABASE_ANON_KEY found!');
  }
  
  // Check for common issues
  console.log('\n--- Common Issues Check ---');
  if (content.includes('SUPABASE_URL') && !content.includes('VITE_SUPABASE_URL')) {
    console.log('⚠️  Found SUPABASE_URL but missing VITE_ prefix!');
  }
  if (content.includes(' = ')) {
    console.log('⚠️  Found spaces around = sign!');
  }
  if (content.match(/VITE_SUPABASE_URL\s*=\s*["']/)) {
    console.log('⚠️  Found quotes around URL value!');
  }
  if (content.match(/VITE_SUPABASE_ANON_KEY\s*=\s*["']/)) {
    console.log('⚠️  Found quotes around KEY value!');
  }
  
} else {
  console.log('❌ .env file NOT FOUND!');
  console.log('\nPlease create it in:', envPath);
  console.log('\nExample content:');
  console.log('VITE_SUPABASE_URL=https://your-project-id.supabase.co');
  console.log('VITE_SUPABASE_ANON_KEY=your-anon-key-here');
}

console.log('\n=== End of Check ===');

