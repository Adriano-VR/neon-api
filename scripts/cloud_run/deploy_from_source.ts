import { exec } from 'child_process';
import { promisify } from 'util';

const execPromise = promisify(exec);

const projectId = 'supersquad-468119';
const location = 'southamerica-east1';


async function deployFromSource(projectId: string, location: string, serviceId: string, sourcePath: string) {
    console.log(`Deploying service ${serviceId} from source code in ${sourcePath} to Cloud Run...`);
    try {
        // The gcloud CLI handles the Cloud Build and Cloud Run API calls internally for source deployments.
        // We are essentially wrapping the gcloud command here.
        const { stdout, stderr } = await execPromise(`gcloud run deploy ${serviceId} --source ${sourcePath} --project ${projectId} --region ${location}`);
        console.log('gcloud stdout:', stdout);
        if (stderr) {
            console.error('gcloud stderr:', stderr);
        }
        console.log('Service deployed successfully from source.');
    } catch (error) {
        console.error('Error deploying service from source:', error);
    }
}

// // Example usage (replace with your actual project details, service ID, and source path)
// deployFromSource(
//     'your-gcp-project-id',
//     'us-central1',
//     'mcp-server-from-source',
//     '.' // Path to your source code directory (e.g., "." for current directory)
// );


