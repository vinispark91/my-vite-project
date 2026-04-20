export function isAvailable() {
	return new Promise<boolean>((resolve) => SafariViewController.isAvailable(resolve));
}

export function show(url: string) {
	return new Promise<SafariViewControllerShowResult>((resolve, reject) => {
		SafariViewController.show(
			{
				url: url,
				enterReaderModeIfAvailable: false
			},
			resolve,
			reject
		);
	});
}


