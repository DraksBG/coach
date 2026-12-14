import { Redirect, type Href } from 'expo-router';
import type { ReactNode } from 'react';
import ErrorNote from '@/ui/ErrorNote';
import Loading from '@/ui/Loading';
import Screen from '@/ui/Screen';
import { useAuthSync } from '@/features/session/useAuthSync';
import { useGate, type GateState } from '@/features/session/useGate';

const HOMES: Record<GateState, Href> = { 'signed-out': '/sign-in', ready: '/' };

type GateProps = {
	need: GateState;
	children: ReactNode;
};

const Gate = ({ need, children }: GateProps) => {
	useAuthSync();
	const gate = useGate();
	if (gate.status === 'loading') {
		return (
			<Screen top glow={null}>
				<Loading />
			</Screen>
		);
	}
	if (gate.status === 'error') {
		return (
			<Screen top glow={null}>
				<ErrorNote text={gate.error} onRetry={gate.retry} />
			</Screen>
		);
	}
	if (gate.status !== need) {
		return <Redirect href={HOMES[gate.status]} />;
	}
	return children;
};

export default Gate;
